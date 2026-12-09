/* RED Line storefront script (spec WI-10). Loaded from Header Code. Vanilla JS, product pages only.
   F1 sticky order bar (mobile), F2 size-chart popup, F3 stock badge. Each feature quits silently if its anchors are missing.
   Source: store/theme/custom-assets/js/redline-custom.js */
(function () {
  'use strict';
  var BAR_TEXT = 'اطلب الآن — الدفع عند الاستلام';
  var SIZE_BTN = '📏 جدول المقاسات بالوزن والطول';
  var POP_TITLE = 'اختار مقاسك';
  var POP_NOTE = 'لو وزنك بين مقاسين، اختار المقاس الأكبر لو بتحب اللبس الواسع.';
  var BADGE = '✅ متوفر في المخزن — جاهز للشحن';
  var OOS = /نفذ|نفد|غير متوفر|out of stock|sold out/i;
  var MOBILE = window.matchMedia('(max-width: 768px)');
  var bar, pop, lastFocus, queued;

  function $(s, r) { return (r || document).querySelector(s); }
  function isProduct() { return /^\/(?:[a-z]{2}\/)?products\//.test(location.pathname); }
  function details() { return $('.p_details_container'); }
  function el(tag, cls, text) { var e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; }

  /* F1: sticky order bar */
  function target() { var d = details(); return d && ($('.product_form_checkout', d) || $('.checkout_btn', d) || $('.button_variations_container', d)); }
  function ensureBar() {
    if (bar && document.body.contains(bar)) return;
    if (!target()) return;
    bar = el('button', 'rl-sticky-bar', BAR_TEXT);
    bar.type = 'button';
    bar.setAttribute('aria-hidden', 'true');
    bar.addEventListener('click', function () { var t = target(); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    document.body.appendChild(bar);
    updateBar();
  }
  function inView(e, top, bottom) { if (!e) return false; var r = e.getBoundingClientRect(); return r.height > 0 && r.bottom > top && r.top < bottom; }
  function updateBar() {
    if (!bar) return;
    var d = details(), vh = window.innerHeight, h = bar.offsetHeight || 56;
    var show = isProduct() && MOBILE.matches && !!d && !pop &&
      !inView($('.product_form_checkout', d), 0, vh) &&          // the form is on screen
      !inView($('.checkout_btn', d), vh - h - 8, vh) &&           // the buy button would sit under the bar
      !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
    bar.classList.toggle('is-visible', show);
    bar.setAttribute('aria-hidden', show ? 'false' : 'true');
    bar.tabIndex = show ? 0 : -1;
  }

  /* F2: size-chart popup (copies the table from the product description) */
  function sizeTable() { var d = details(); return d && $('.product_description table', d); }
  function ensureSizeBtn() {
    var d = details(); if (!d || $('.rl-size-btn', d)) return;
    var sizes = $('.button_variations_container', d), table = sizeTable();
    if (!sizes || !table) return;
    var wrap = sizes.closest('[id^="headlessui-radiogroup"]') || sizes;
    var b = el('button', 'rl-size-btn', SIZE_BTN);
    b.type = 'button';
    b.setAttribute('aria-haspopup', 'dialog');
    b.addEventListener('click', openPop);
    wrap.parentNode.insertBefore(b, wrap.nextSibling);
  }
  function openPop() {
    var table = sizeTable(); if (!table || pop) return;
    lastFocus = document.activeElement;
    pop = el('div', 'rl-pop');
    var sheet = el('div', 'rl-pop-sheet');
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', POP_TITLE);
    var head = el('div', 'rl-pop-head'), close = el('button', 'rl-pop-close', '✕');
    close.type = 'button'; close.setAttribute('aria-label', 'إغلاق');
    close.addEventListener('click', closePop);
    head.appendChild(el('h2', 'rl-pop-title', POP_TITLE)); head.appendChild(close);
    var body = el('div', 'rl-pop-body'), t = table.cloneNode(true);
    t.className = 'rl-pop-table';
    body.appendChild(t); body.appendChild(el('p', 'rl-pop-note', POP_NOTE));
    sheet.appendChild(head); sheet.appendChild(body); pop.appendChild(sheet);
    pop.addEventListener('click', function (e) { if (e.target === pop) closePop(); });
    document.body.appendChild(pop);
    document.documentElement.classList.add('rl-lock');
    document.addEventListener('keydown', onKey);
    close.focus();
    updateBar();
  }
  function closePop() {
    if (!pop) return;
    pop.remove(); pop = null;
    document.documentElement.classList.remove('rl-lock');
    document.removeEventListener('keydown', onKey);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    updateBar();
  }
  function onKey(e) { if (e.key === 'Escape') closePop(); }

  /* F3: stock badge under the price */
  function ensureBadge() {
    var d = details(); if (!d) return;
    var row = $('.ab-pd-price-rating-row', d) || $('.ab-pd-price-group', d); if (!row) return;
    var b = $('.rl-stock-badge', d);
    if (!b) { b = el('p', 'rl-stock-badge', BADGE); row.parentNode.insertBefore(b, row.nextSibling); }
    var form = $('form', d), btn = $('.checkout_btn', d) || $('.form_checkout_btn', d);
    var oos = (btn && btn.disabled) || (form && OOS.test(form.textContent || ''));
    b.hidden = !!oos;
  }

  function run() {
    queued = false;
    if (!isProduct()) { if (bar) bar.classList.remove('is-visible'); closePop(); return; }
    try { ensureBar(); } catch (e) {}
    try { ensureSizeBtn(); } catch (e) {}
    try { ensureBadge(); } catch (e) {}
    updateBar();
  }
  function queue() { if (!queued) { queued = true; setTimeout(run, 150); } }
  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; updateBar(); }); } }

  function start() {
    run();
    // The store is a single-page app: re-check after client-side navigation and re-renders.
    new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    document.addEventListener('focusin', onScroll);
    document.addEventListener('focusout', function () { setTimeout(updateBar, 50); });
  }
  // Start after load so the page has hydrated before anything is inserted.
  if (document.readyState === 'complete') setTimeout(start, 300);
  else window.addEventListener('load', function () { setTimeout(start, 300); });
})();
