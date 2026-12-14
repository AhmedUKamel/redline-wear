/* RED Line storefront script (spec WI-10, WI-12, WI-21). Loaded from Header Code. Vanilla JS.
   F1 sticky order bar (mobile), F2 size-chart popup, F3 stock badge (product pages only);
   F4 phone check on every order form (product page and /checkout);
   F5 «أضف للسلة» next to the one-page order form (the platform hides its own there);
   F6 fabric chips under the price and a trust row + delivery line under the order button (product pages, WI-31);
   F7 FAQ after the last homepage section (WI-32);
   Arabic labels in the mobile menu (every page). Each feature quits silently if its anchors are missing.
   Source: store/theme/custom-assets/js/redline-custom.js */
(function () {
  'use strict';
  var BAR_TEXT = 'اطلب الآن — الدفع عند الاستلام';
  var SIZE_BTN = '📏 جدول المقاسات بالوزن';
  var POP_TITLE = 'اختار مقاسك';
  var POP_NOTE = 'لو وزنك بين مقاسين، اختار المقاس الأكبر لو بتحب اللبس الواسع.';
  var BADGE = '✅ متوفر في المخزن — جاهز للشحن';
  var OOS = /نفذ|نفد|غير متوفر|out of stock|sold out/i;
  var MOBILE = window.matchMedia('(max-width: 768px)');
  var CART_BTN = 'أضف للسلة';
  var CART_OK = '✅ اتضافت للسلة';
  var CART_FAIL = 'حصلت مشكلة ومتضافتش للسلة. جرّب تاني، أو اطلب على طول من الزرار الأحمر.';
  var CART_URL = 'https://api.easy-orders.net/api/v1/cart-items/guest';
  var CHIPS = ['ميلتون تقيل', 'مبطّن من جوه', 'ضد الوبر'];
  var ICONS = 'https://files.easy-orders.net/';
  var TRUST = [
    ['1796853965942799317.png', 'ادفع عند الاستلام'],
    ['1796853917836661407.png', 'عاين قبل ما تدفع'],
    ['1796853942751666338.png', 'استبدال مجاني 14 يوم']
  ];
  var DELIVERY = '🚚 التوصيل: 2–4 أيام عمل للقاهرة والجيزة، و5–7 لباقي المحافظات';
  var FAQ_TITLE = 'أسئلة بتتكرر';
  // Answers repeat the policy pages and Store Info: change them together.
  var FAQ = [
    ['الدفع إزاي؟', 'كاش عند الاستلام، وتقدر تعاين الأوردر قبل ما تدفع.'],
    ['الشحن بكام؟', '100 ج.م لكل المحافظات، ومجاني للطلبات من 1,500 ج.م.'],
    ['الأوردر يوصل إمتى؟', 'من 2 إلى 4 أيام عمل للقاهرة والجيزة، ومن 5 إلى 7 أيام عمل لباقي المحافظات.'],
    ['أختار مقاسي إزاي؟', 'افتح «جدول المقاسات» في صفحة المنتج. لو وزنك بين مقاسين، اختار الأكبر لو بتحب اللبس الواسع.'],
    ['لو المقاس مش مظبوط؟', 'الاستبدال مجاني خلال 14 يوم من الاستلام (مقاس أو لون)، والقطعة بحالتها الأصلية: مش ملبوسة، مش مغسولة، وبالتيكت.'],
    ['ينفع أرجّع الأوردر؟', 'أيوه خلال 14 يوم بنفس الشروط، ومصاريف الشحن على العميل، والمبلغ بيرجع خلال 7 أيام عمل من وصول القطعة لينا.'],
    ['الخامة إيه؟', 'ميلتون تقيلة، مبطّنة من جوه، ضد الوبر.'],
    ['أتواصل معاكم إزاي؟', 'واتساب أو تليفون: 01129236728']
  ];
  var bar, pop, cartPop, lastFocus, queued, adding, products = {};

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
      !inView($('.rl-cart-btn', d), vh - h - 8, vh) && !cartPop &&
      !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
    bar.classList.toggle('is-visible', show);
    bar.setAttribute('aria-hidden', show ? 'false' : 'true');
    bar.tabIndex = show ? 0 : -1;
  }

  /* F2: size-chart popup (copies every table from the product description; suits have 2, each with a
     <p><strong> caption just before it, WI-24) */
  function sizeTable() { var d = details(); return d && $('.product_description table', d); }
  function sizeTables() { var d = details(); return d ? Array.prototype.slice.call(d.querySelectorAll('.product_description table')) : []; }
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
    var body = el('div', 'rl-pop-body'), tables = sizeTables();
    tables.forEach(function (tb) {
      var cap = tb.previousElementSibling;
      if (tables.length > 1 && cap && cap.tagName === 'P' && cap.querySelector('strong')) body.appendChild(el('h3', 'rl-pop-cap', cap.textContent.trim()));
      var t = tb.cloneNode(true); t.className = 'rl-pop-table'; body.appendChild(t);
    });
    body.appendChild(el('p', 'rl-pop-note', POP_NOTE));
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

  /* F5: add to cart. With the one-page form on, the platform renders no «أضف للسلة», so this one adds the selected
     variant through the same storefront call the platform uses (undocumented: if it changes, only this button fails). */
  function slug() { return decodeURIComponent(location.pathname.replace(/\/+$/, '').split('/').pop()); }
  function pageData(doc) {
    var s = doc.getElementById('__NEXT_DATA__');
    return s ? JSON.parse(s.textContent).props.pageProps : null;
  }
  // The data in the page is only for the first product opened; after in-app navigation, read the new page's.
  function loadProduct() {
    var key = slug();
    if (products[key]) return Promise.resolve(products[key]);
    var d = pageData(document);
    if (d && d.product && d.product.slug === key) return Promise.resolve(products[key] = d);
    return fetch(location.pathname).then(function (r) { return r.text(); }).then(function (html) {
      var n = pageData(new DOMParser().parseFromString(html, 'text/html'));
      if (!n || !n.product || n.product.slug !== key) throw new Error('product');
      return (products[key] = n);
    });
  }
  // The picker shows each choice as «اللون: اسود». Wrappers repeat the label followed by every option, so the
  // shortest visible match is the label itself.
  function chosen(name) {
    var all = details().querySelectorAll('*'), best = '';
    for (var i = 0; i < all.length; i++) {
      var t = all[i].textContent.trim();
      if (t.indexOf(name + ':') === 0 && t.length > name.length + 1 && (!best || t.length < best.length) && all[i].offsetHeight) best = t;
    }
    return best.slice(name.length + 1).trim();
  }
  function quantity() { var q = $('.in-product-quantity-counter p', details()); return Math.max(1, parseInt(q && q.textContent, 10) || 1); }
  function addToCart() {
    if (adding) return;
    adding = true;
    var btn = $('.rl-cart-btn', details());
    if (btn) btn.disabled = true;
    var qty = quantity(), summary = '';
    loadProduct().then(function (data) {
      var p = data.product, picks = {};
      (p.variations || []).forEach(function (v) { picks[v.name] = chosen(v.name); });
      var variant = (p.variants || []).filter(function (v) {
        return v.variation_props.every(function (x) { return picks[x.variation] === x.variation_prop; });
      })[0];
      if ((p.variants || []).length && !variant) throw new Error('variant');
      var guest = JSON.parse(localStorage.getItem('guest-id')).state.guestId;
      if (!guest) throw new Error('guest');
      var body = { product_id: p.id, quantity: qty, guest_id: guest, metadata: {} };
      if (variant) body.variant_id = variant.id;
      var headers = { 'Content-Type': 'application/json' };
      if (data.currencyId) { headers['Currency-Id'] = data.currencyId; headers.currencyId = data.currencyId; }
      summary = [p.name].concat(Object.keys(picks).map(function (k) { return k + ': ' + picks[k]; }), 'العدد: ' + qty).join(' • ');
      return fetch(CART_URL, { method: 'POST', headers: headers, body: JSON.stringify(body) });
    }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      cartSheet(true, summary);
    }).catch(function () {
      cartSheet(false, CART_FAIL);                                  // never retried automatically
    }).then(function () { adding = false; if (btn) btn.disabled = false; });
  }
  // The store's cart counter only updates on a page load, so closing a successful add reloads the page.
  function cartSheet(ok, text) {
    if (cartPop) return;
    var title = ok ? CART_OK : 'لم تتم الإضافة';
    cartPop = el('div', 'rl-pop');
    var sheet = el('div', 'rl-pop-sheet rl-cart-sheet');
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', title);
    var head = el('div', 'rl-pop-head'), close = el('button', 'rl-pop-close', '✕');
    close.type = 'button'; close.setAttribute('aria-label', 'إغلاق');
    head.appendChild(el('h2', 'rl-pop-title', title)); head.appendChild(close);
    sheet.appendChild(head); sheet.appendChild(el('p', 'rl-pop-note', text));
    function done() {
      cartPop.remove(); cartPop = null;
      document.documentElement.classList.remove('rl-lock');
      document.removeEventListener('keydown', esc);
      if (ok) location.reload(); else updateBar();
    }
    function esc(e) { if (e.key === 'Escape') done(); }
    if (ok) {
      var go = el('button', 'rl-cart-go', 'إتمام الطلب'), more = el('button', 'rl-cart-more', 'كمّل تسوّق');
      go.type = more.type = 'button';
      go.addEventListener('click', function () { location.href = '/checkout'; });
      more.addEventListener('click', done);
      sheet.appendChild(go); sheet.appendChild(more);
    }
    close.addEventListener('click', done);
    cartPop.addEventListener('click', function (e) { if (e.target === cartPop) done(); });
    document.addEventListener('keydown', esc);
    cartPop.appendChild(sheet); document.body.appendChild(cartPop);
    document.documentElement.classList.add('rl-lock');
    close.focus();
    updateBar();
  }
  function ensureCartBtn() {
    var d = details(); if (!d) return;
    var buy = $('.checkout_btn', d);
    if (!buy || !$('.in-product-quantity-counter', d)) return;      // only next to the one-page form
    var b = $('.rl-cart-btn', d);
    if (!b) {
      var native = [].some.call(d.querySelectorAll('button'), function (x) { return x.textContent.trim() === CART_BTN; });
      if (native) return;
      b = el('button', 'rl-cart-btn', CART_BTN);
      b.type = 'button';
      b.addEventListener('click', addToCart);
      var box = buy.parentNode;
      box.parentNode.insertBefore(b, box.nextSibling);
    }
    b.hidden = !!buy.disabled;
  }

  /* F6: fabric chips, trust row, delivery line (WI-31). The governorate field is free text, so the line is fixed. */
  function ensureChips() {
    var d = details(); if (!d || $('.rl-chips', d)) return;
    var row = $('.ab-pd-price-rating-row', d) || $('.ab-pd-price-group', d); if (!row) return;
    var list = el('ul', 'rl-chips');
    CHIPS.forEach(function (c) { list.appendChild(el('li', 'rl-chip', c)); });
    row.parentNode.insertBefore(list, row.nextSibling);
  }
  function ensureTrust() {
    var d = details(); if (!d || $('.rl-trust', d)) return;
    var btn = $('.product_form_checkout .form_checkout_btn', d); if (!btn) return;
    var box = el('div', 'rl-trust'), row = el('ul', 'rl-trust-row');
    TRUST.forEach(function (t) {
      var li = el('li', 'rl-trust-item'), img = el('img', 'rl-trust-icon');
      img.src = ICONS + t[0]; img.alt = ''; img.width = img.height = 22;
      li.appendChild(img); li.appendChild(el('span', 'rl-trust-text', t[1]));
      row.appendChild(li);
    });
    box.appendChild(row); box.appendChild(el('p', 'rl-delivery', DELIVERY));
    var wrap = btn.parentNode;
    wrap.parentNode.insertBefore(box, wrap.nextSibling);
  }

  /* F7: homepage FAQ (WI-32). The store is a single-page app, so it is removed again on other pages. */
  function ensureFaq() {
    var faq = $('.rl-faq');
    if (!/^\/(?:[a-z]{2}\/?)?$/.test(location.pathname)) { if (faq) faq.remove(); return; }
    var main = $('main.container_class');
    if (faq || !main || !$('.ab-categories', main)) return;
    faq = el('section', 'rl-faq');
    faq.appendChild(el('h2', 'rl-faq-title', FAQ_TITLE));
    FAQ.forEach(function (q) {
      var item = el('details', 'rl-faq-item');
      item.appendChild(el('summary', 'rl-faq-q', q[0])); item.appendChild(el('p', 'rl-faq-a', q[1]));
      faq.appendChild(item);
    });
    main.appendChild(faq);
  }

  /* F4: phone check (WI-12). EasyOrders only checks for at least 11 characters, so 02..., 013..., 12-digit and
     Arabic-digit numbers got through. Normalize, then block submit until the number is 01[0125] + 8 digits. */
  var PHONE_RE = /^01[0125][0-9]{8}$/;
  var PHONE_ERR = 'رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015';
  var PHONES = 'input[name="phone"], input[name="phone_alt"]';
  var setValue = (Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value') || {}).set;
  function normPhone(v) {
    return String(v || '').replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 0x0660; })
      .replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 0x06F0; })
      .replace(/[\s\-‎‏]/g, '');
  }
  function phoneErr(input, show) {
    var box = input.closest('.relative') || input, e = box.parentNode && $('.rl-phone-err', box.parentNode);
    if (!show) { if (e) e.remove(); input.removeAttribute('aria-invalid'); return; }
    if (!e) {
      e = el('p', 'rl-phone-err', PHONE_ERR);
      e.setAttribute('role', 'alert');
      e.style.cssText = 'color:#DC2626;font-size:14px;line-height:1.5;margin:6px 0 0;';
      box.parentNode.insertBefore(e, box.nextSibling);
    }
    input.setAttribute('aria-invalid', 'true');
  }
  function onPhoneInput(ev) {
    var t = ev.target;
    if (!t || !t.matches || !t.matches(PHONES)) return;
    var n = normPhone(t.value);
    if (n !== t.value && setValue) { setValue.call(t, n); t.dispatchEvent(new Event('input', { bubbles: true })); }
    if (t.name === 'phone' && PHONE_RE.test(n)) phoneErr(t, false);
  }
  function phoneBlocks(form) {
    var p = form && form.querySelector && form.querySelector('input[name="phone"]');
    if (!p) return false;
    var n = normPhone(p.value);
    if (n !== p.value && setValue) { setValue.call(p, n); p.dispatchEvent(new Event('input', { bubbles: true })); }
    if (PHONE_RE.test(n)) { phoneErr(p, false); return false; }
    phoneErr(p, true);
    p.scrollIntoView({ behavior: 'smooth', block: 'center' });
    p.focus({ preventScroll: true });
    return true;
  }
  function stop(ev) { ev.preventDefault(); ev.stopImmediatePropagation(); ev.stopPropagation(); }
  function onSubmit(ev) { if (phoneBlocks(ev.target)) stop(ev); }
  function onClick(ev) {
    var b = ev.target && ev.target.closest && ev.target.closest('button, input[type="submit"]');
    if (!b || !b.form || (b.type && b.type !== 'submit')) return;
    if (phoneBlocks(b.form)) stop(ev);
  }
  // Capture listeners on window run before the store's own (React) handlers.
  try {
    window.addEventListener('input', onPhoneInput, true);
    window.addEventListener('submit', onSubmit, true);
    window.addEventListener('click', onClick, true);
  } catch (e) {}

  /* WI-21: the mobile-menu rows «Search» / «Language» come from the platform, not from a theme label. Only the text
     node's value is changed, so the store's own rendering keeps its node. */
  var MENU_LABELS = { Search: 'بحث', Language: 'اللغة' };
  function menuLabels() {
    var spans = document.querySelectorAll('.ps-mobile-menu .ps-mobile-link--iconrow span');
    for (var i = 0; i < spans.length; i++) {
      var n = spans[i].firstChild;
      if (n && n.nodeType === 3 && MENU_LABELS.hasOwnProperty(n.nodeValue.trim())) n.nodeValue = MENU_LABELS[n.nodeValue.trim()];
    }
  }

  function run() {
    queued = false;
    try { menuLabels(); } catch (e) {}
    try { ensureFaq(); } catch (e) {}
    if (!isProduct()) { if (bar) bar.classList.remove('is-visible'); closePop(); return; }
    try { ensureBar(); } catch (e) {}
    try { ensureSizeBtn(); } catch (e) {}
    try { ensureBadge(); } catch (e) {}
    try { ensureCartBtn(); } catch (e) {}
    try { ensureChips(); } catch (e) {}
    try { ensureTrust(); } catch (e) {}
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
    document.addEventListener('click', queue);                  // opening the menu re-checks its labels
    document.addEventListener('focusin', onScroll);
    document.addEventListener('focusout', function () { setTimeout(updateBar, 50); });
  }
  // Start after load so the page has hydrated before anything is inserted.
  if (document.readyState === 'complete') setTimeout(start, 300);
  else window.addEventListener('load', function () { setTimeout(start, 300); });
})();
