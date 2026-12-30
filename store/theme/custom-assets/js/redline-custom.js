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
    var btn = $('.product_form_checkout .form_checkout_btn', d) || $('.checkout_btn', d); if (!btn) return;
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
  /* F8: fit line and the sizes/fabric accordions. FIT is assumed until the owner confirms the model. */
  var FIT = 'الموديل طوله 180 سم ووزنه 78 كجم ولابس مقاس L';
  var SIZES = {
    hoodie: [['M', 58, 68], ['L', 60, 70], ['XL', 62, 72], ['2XL', 64, 74], ['3XL', 66, 76]],
    crewneck: [['M', 58, 64], ['L', 60, 66], ['XL', 62, 68], ['2XL', 64, 70]],
    sweatpants: [['M', 58, 102], ['L', 60, 104], ['XL', 62, 106], ['2XL', 64, 108]]
  };
  function measTable(rows, width, length, part) {
    var h = (part ? '<p class="rl-meas-part">' + part + '</p>' : '') +
      '<table><thead><tr><th>المقاس</th><th>' + width + '</th><th>' + length + '</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      h += '<tr' + (r[0] === 'L' ? ' class="is-model"' : '') + '><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>';
    });
    return h + '</tbody></table>';
  }
  function ensureInfo() {
    var d = details(); if (!d || !isProduct()) return;
    var key = slug(), old = $('.rl-info', d);
    if (old && old.getAttribute('data-slug') === key) return;
    if (old) old.parentNode.removeChild(old);
    var trust = $('.rl-trust', d); if (!trust) return;
    var pants = /sweatpants|tracksuit/.test(key);
    var top = /sweatpants/.test(key) ? '' : /crewneck/.test(key) ? 'crewneck' : /hoodie/.test(key) ? 'hoodie' : '';
    if (!top && !pants) return;
    var meas = '';
    if (top) meas += measTable(top === 'hoodie' && pants ? SIZES.hoodie.slice(0, 4) : SIZES[top], 'العرض', 'الطول', pants ? 'الجاكيت' : '');
    if (pants) meas += measTable(SIZES.sweatpants, 'عرض الوسط', 'طول البنطلون', top ? 'البنطلون' : '');
    var box = el('div', 'rl-info');
    box.setAttribute('data-slug', key);
    box.innerHTML = '<p class="rl-fit">' + FIT + '</p>' +
      '<details><summary>المقاسات</summary><div class="rl-info-body">' + meas +
      '<p>العرض بيتقاس من تحت الإبط للإبط. القياسات بتختلف ±1 سم.</p></div></details>' +
      '<details><summary>الخامة</summary><div class="rl-info-body"><p>ميلتون تقيلة، مبطّنة من جوه، ضد الوبر.</p></div></details>';
    trust.parentNode.insertBefore(box, trust.nextSibling);
  }

  /* F9: videos (hero, lookbook, unboxing, product gallery). Muted loops, loaded only when on screen;
     poster only with prefers-reduced-motion or Save-Data. */
  var CDN = 'https://files.easy-orders.net/';
  var STILL = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ||
    !!(navigator.connection && navigator.connection.saveData);
  var io = null;
  function video(cls, src, poster, label) {
    var v = document.createElement('video');
    v.className = cls; v.muted = true; v.loop = true; v.preload = 'none';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.poster = CDN + poster; v.setAttribute('data-src', CDN + src);
    if (label) v.setAttribute('aria-label', label); else v.setAttribute('aria-hidden', 'true');
    if (STILL) { if (label) v.controls = true; if (label) v.src = CDN + src; return v; }
    if (!('IntersectionObserver' in window)) { v.src = CDN + src; v.controls = true; return v; }
    io = io || new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        var t = en.target;
        if (en.isIntersecting) {
          if (!t.getAttribute('src')) t.src = t.getAttribute('data-src');
          t.muted = true; var p = t.play(); if (p && p.catch) p.catch(function () {});
        } else if (!t.paused) t.pause();
      });
    }, { threshold: 0.25 });
    io.observe(v);
    return v;
  }
  function add(parent, tag, cls, text) { var e = el(tag, cls, text); parent.appendChild(e); return e; }

  /* F10: homepage hero video, fabric callouts, hoodies lookbook, unboxing */
  var CALLOUTS = [
    ['ميلتون تقيل', 'خامة ميلتون تقيلة تدفّيك في الشتا.'],
    ['مبطّن من جوه', 'تبطين من جوه للدفا.'],
    ['ضد الوبر', 'ضد الوبر، فبيحافظ على شكله.']
  ];
  var UNBOXING = [
    ['القطعة', 'قطعة ميلتون تقيلة بالمقاس واللون اللي اخترتهم.'],
    ['التيكت الأصلي', 'بالتيكت، زي ما هي من RED Line.'],
    ['عاين قبل ما تدفع', 'افتح الأوردر مع المندوب وعاينه، وادفع كاش بعدها.']
  ];
  function points(parent, cls, list) {
    var ul = add(parent, 'ul', cls);
    list.forEach(function (c) { var li = add(ul, 'li', ''); add(li, 'h3', '', c[0]); add(li, 'p', '', c[1]); });
  }
  function ensureHome() {
    var home = $('.rl-home'), hero = $('.rl-hero');
    if (!/^\/(?:[a-z]{2}\/?)?$/.test(location.pathname)) {
      if (home) home.remove();
      if (hero) hero.remove();
      return;
    }
    var main = $('main.container_class');
    if (!main || !$('.ab-categories', main)) return;
    var slider = $('section.ps-slider', main);
    if (slider && !$('.rl-hero', slider)) {
      var small = window.matchMedia && matchMedia('(max-width: 768px)').matches;
      hero = el('div', 'rl-hero');
      hero.appendChild(video('rl-hero-video',
        small ? '1797462679000176976.mp4' : '1797497770770102466.mp4',
        small ? '1797495249489027645.webp' : '1797497773315039559.webp'));
      var copy = add(hero, 'div', 'rl-hero-copy');
      add(copy, 'h2', 'rl-hero-h', 'ميلتون تقيل. مبطّن من جوه. معمول للشتا.');
      add(copy, 'p', 'rl-hero-p', 'هوديز وسويت بانتس وأطقم ميلتون، ضد الوبر ومبطّنة من جوه.');
      add(copy, 'a', 'rl-home-btn', 'تسوّق الآن').href = '/collections/melton-hoodies';
      slider.appendChild(hero);
    }
    var faq = $('.rl-faq', main);
    if (home) {
      /* sections the store renders late would otherwise end up below ours */
      if (home.nextElementSibling !== faq) main.insertBefore(home, faq);
      return;
    }
    home = el('div', 'rl-home');
    var fabric = add(home, 'section', 'rl-sec rl-fabric');
    add(fabric, 'h2', 'rl-sec-title', 'الخامة');
    points(fabric, 'rl-calls', CALLOUTS);
    var look = add(home, 'section', 'rl-sec rl-look');
    add(look, 'h2', 'rl-sec-title', 'هوديز ميلتون');
    look.appendChild(video('rl-vid', '1797495301759970847.mp4', '1797462704660984035.webp', 'هوديز ميلتون من RED Line'));
    add(look, 'a', 'rl-home-btn', 'تسوّق الهوديز').href = '/collections/melton-hoodies';
    var box = add(home, 'section', 'rl-sec rl-unbox');
    add(box, 'h2', 'rl-sec-title', 'اللي هيوصلك');
    var row = add(box, 'div', 'rl-unbox-row');
    row.appendChild(video('rl-vid', '1797462646398494078.mp4', '1797462714453965049.webp', 'فتح الأوردر'));
    points(row, 'rl-steps', UNBOXING);
    main.insertBefore(home, faq);
  }

  /* F11: product page videos, per product (store/brand/assets/video/videos.yaml) */
  var PVIDEOS = {
    'melton-oversized-hoodie': [['1797462631287761768.mp4', '1797462706569637686.webp'], ['1797462682811801278.mp4', '1797462704660984035.webp']],
    'melton-oversized-hoodie-tracksuit': [['1797462636364087362.mp4', '1797462708506496452.webp'], ['1797462640354473253.mp4', '1797462710566344263.webp']],
    'melton-crewneck-sweatshirt': [['1797462626344167992.mp4', '1797462693185329824.webp'], ['1797462621357221431.mp4', '1797462689398210663.webp']],
    'melton-crewneck-sweatshirt-tracksuit': [['1797462621357221431.mp4', '1797462689398210663.webp']],
    'melton-wide-leg-sweatpants': [['1797462672161501185.mp4', '1797462702805293177.webp']]
  };
  function ensureVideos() {
    var d = details(); if (!d || !isProduct()) return;
    var key = slug(), old = $('.rl-pvid', d);
    if (old && old.getAttribute('data-slug') === key) return;
    if (old) old.parentNode.removeChild(old);
    var list = PVIDEOS[key], info = $('.rl-info', d);
    if (!list || !info) return;
    var box = el('div', 'rl-pvid' + (list.length === 1 ? ' is-single' : ''));
    box.setAttribute('data-slug', key);
    list.forEach(function (x, i) { box.appendChild(video('rl-vid', x[0], x[1], 'فيديو المنتج ' + (i + 1))); });
    info.parentNode.insertBefore(box, info.nextSibling);
  }

  /* F12: category tiles with the real photos, second photo on hover */
  var TILES = {
    'melton-tracksuits': ['1797497838120510009.webp', '1797462780702869697.webp'],
    'melton-hoodies': ['1797497840132335714.webp', '1797462761275975877.webp'],
    'melton-sweatpants': ['1797497842115616058.webp', '1797462755512000733.webp']
  };
  function ensureTiles() {
    var tiles = document.querySelectorAll('.ab-categories .ab-cat-tile');
    for (var i = 0; i < tiles.length; i++) {
      var t = tiles[i], set = TILES[(t.getAttribute('href') || '').replace(/\/+$/, '').split('/').pop()];
      var media = $('.ab-cat-tile__media', t), img = $('.ab-cat-tile__img', t);
      if (!set || !media || !img || $('.rl-tile-alt', media)) continue;
      img.src = CDN + set[0];
      var alt = el('img', 'rl-tile-alt');
      alt.alt = ''; alt.loading = 'lazy'; alt.src = CDN + set[1];
      media.insertBefore(alt, img.nextSibling);
    }
  }

  /* F13: one rotating announcement line on mobile (the desktop marquee stays) */
  var annTimer = null, annAt = 0;
  function ensureAnnounce() {
    var bar = $('.ps-announce');
    if (!bar || $('.rl-announce', bar)) return;
    var texts = [], items = bar.querySelectorAll('.ps-announce-marquee-item');
    for (var i = 0; i < items.length; i++) {
      var t = items[i].textContent.trim();
      if (t && texts.indexOf(t) < 0) texts.push(t);
    }
    if (!texts.length) return;
    var line = el('p', 'rl-announce', texts[annAt % texts.length]);
    bar.appendChild(line);
    bar.classList.add('rl-has-line');
    if (annTimer) clearInterval(annTimer);
    annTimer = setInterval(function () {
      var cur = $('.rl-announce');
      if (cur) cur.textContent = texts[++annAt % texts.length];
    }, 4000);
  }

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
    try { ensureHome(); } catch (e) {}
    try { ensureTiles(); } catch (e) {}
    try { ensureAnnounce(); } catch (e) {}
    if (!isProduct()) { if (bar) bar.classList.remove('is-visible'); closePop(); return; }
    try { ensureBar(); } catch (e) {}
    try { ensureSizeBtn(); } catch (e) {}
    try { ensureBadge(); } catch (e) {}
    try { ensureCartBtn(); } catch (e) {}
    try { ensureChips(); } catch (e) {}
    try { ensureTrust(); } catch (e) {}
    try { ensureInfo(); } catch (e) {}
    try { ensureVideos(); } catch (e) {}
    try { ensureGalleryDup(); } catch (e) {}
    updateBar();
  }
  // G1: the share-link image (first og:image = last og:image = the grey photo) is added as the LAST gallery image too.
  // When the last slide shows the same image as the first, hide it (slide, dot, counter total) so shoppers see one copy.
  // Only when both srcs match: size charts and other products are untouched.
  function ensureGalleryDup() {
    var gs = document.querySelectorAll('.ab-gallery');
    for (var i = 0; i < gs.length; i++) {
      var g = gs[i];
      var slides = g.querySelectorAll('.ab-gallery-slide');
      var n = slides.length;
      var last = n > 1 ? slides[n - 1] : null;
      var a = n > 1 ? slides[0].querySelector('img') : null;
      var b = last ? last.querySelector('img') : null;
      var dup = !!(a && b && (a.getAttribute('src') || '') && a.getAttribute('src') === b.getAttribute('src') && n > 2);
      if (!dup) {
        if (g.hasAttribute('data-rl-dup')) {
          g.removeAttribute('data-rl-dup');
          var old = g.querySelectorAll('.rl-dup-last');
          for (var k = 0; k < old.length; k++) old[k].classList.remove('rl-dup-last');
        }
        continue;
      }
      g.setAttribute('data-rl-dup', '1');
      last.classList.add('rl-dup-last');
      var dots = g.querySelectorAll('.ab-gallery-dot');
      if (dots.length === n) dots[n - 1].classList.add('rl-dup-last');
      var tot = g.querySelector('[data-ab-gallery-counter-total]');
      if (tot && tot.textContent !== String(n - 1)) tot.textContent = String(n - 1);
    }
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
