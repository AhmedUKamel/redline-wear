/* RED Line theme script. Vanilla JS, no dependencies. */
/*RL_DATA*/
(function () {
  'use strict';
  var D = document, W = window, H = D.documentElement;
  var I18N = W.RL_I18N || { ar: {}, en: {} }, CAT = W.RL_CAT || {}, PROD = W.RL_PROD || {}, COLORS = W.RL_COLORS || {};
  var API = W.__EO_STORE_API_BASE__ || 'https://api.easy-orders.net/api/v1';
  var CART_URL = API + '/cart-items/guest';
  var REDUCED = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SAVE = !!(navigator.connection && navigator.connection.saveData);
  var MOBILE = W.matchMedia('(max-width: 768px)');
  var lang = 'ar';

  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function el(tag, cls, text) { var e = D.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function t(key) { var v = (I18N[lang] || {})[key]; return v == null ? '' : v; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function slug() { return decodeURIComponent(location.pathname.replace(/\/+$/, '').split('/').pop()); }
  function isProduct() { return /^\/(?:[a-z]{2}\/)?products\//.test(location.pathname); }
  function nextData() { try { return JSON.parse($('#__NEXT_DATA__').textContent).props.pageProps; } catch (e) { return null; } }
  function cookie(name) { var m = D.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; }

  /* ---------- language ---------- */
  function readLang() {
    var c = cookie('lang'), s = '';
    try { s = localStorage.getItem('rl-lang') || ''; } catch (e) {}
    return (c || s) === 'en' ? 'en' : 'ar';
  }
  function cur() { return lang === 'en' ? 'EGP' : ((W.__rlCur) || 'ج.م'); }
  function applyLang(l, persist) {
    lang = l === 'en' ? 'en' : 'ar';
    H.lang = lang; H.dir = lang === 'en' ? 'ltr' : 'rtl';
    if (persist) {
      D.cookie = 'lang=' + lang + ';path=/;max-age=31536000;samesite=lax';
      try { localStorage.setItem('rl-lang', lang); } catch (e) {}
    }
    translate(D);
  }
  function translate(root) {
    $$('[data-t-aria]', root).forEach(function (e) { e.setAttribute('aria-label', t(e.getAttribute('data-t-aria'))); });
    $$('[data-t-ph]', root).forEach(function (e) { e.setAttribute('placeholder', t(e.getAttribute('data-t-ph'))); });
    $$('[data-t-title]', root).forEach(function (e) { e.setAttribute('title', t(e.getAttribute('data-t-title'))); });
    $$('[data-t-alt]', root).forEach(function (e) { e.setAttribute('alt', t(e.getAttribute('data-t-alt'))); });
    $$('[data-cat]', root).forEach(function (e) {
      if (!e.hasAttribute('data-ar-txt')) e.setAttribute('data-ar-txt', e.textContent.trim());
      var n = CAT[e.getAttribute('data-cat')];
      e.textContent = lang === 'en' && n ? n : e.getAttribute('data-ar-txt');
    });
    $$('[data-pname]', root).forEach(function (e) { setName(e, e.getAttribute('data-pname')); });
    $$('.rl-cur', root).forEach(function (e) {
      if (!e.hasAttribute('data-ar-txt')) { e.setAttribute('data-ar-txt', e.textContent.trim()); if (!W.__rlCur && e.textContent.trim()) W.__rlCur = e.textContent.trim(); }
      e.textContent = lang === 'en' ? 'EGP' : e.getAttribute('data-ar-txt');
    });
    if (root === D || root.contains && root.contains(D.body)) productTexts();
    swapText();
    banners(root);
    $$('[data-rl-lang-btn] span').forEach(function (s) { s.textContent = lang === 'en' ? 'العربية' : 'EN'; });
  }
  /* ---------- dashboard image banners: Arabic image -> English copy (store/home/home-builder.yaml *_en) ---------- */
  var BAN_EN = {
    'https://files.easy-orders.net/1796861760810090443.webp': 'https://files.easy-orders.net/1797503747948526738.webp',
    'https://files.easy-orders.net/1796861766032482591.webp': 'https://files.easy-orders.net/1797503749898867137.webp',
    'https://files.easy-orders.net/1797213592020085884.webp': 'https://files.easy-orders.net/1797503751942880659.webp',
    'https://files.easy-orders.net/1797213598365056824.webp': 'https://files.easy-orders.net/1797503753939964729.webp'
  };
  function banners() {
    $$('.home_banner source, .home_banner img', D).forEach(function (e) {
      var a = e.tagName === 'IMG' ? 'src' : 'srcset', v = e.getAttribute(a) || '', o = e.getAttribute('data-ar-src');
      if (o === null || (v !== o && v !== BAN_EN[o])) { e.setAttribute('data-ar-src', v); o = v; }
      var want = lang === 'en' && BAN_EN[o] ? BAN_EN[o] : o;
      if (v !== want) e.setAttribute(a, want);
    });
  }
  /* ---------- platform text layer: Arabic platform strings -> English (restorable, observer-safe) ---------- */
  var PLAT = W.RL_PLAT || { s: {}, intro: {}, pages: {} }, DICT = null, ORIG = new WeakMap(), AORIG = new WeakMap();
  var AR_RE = /[؀-ۿ]/, ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  function dict() {
    if (DICT) return DICT;
    DICT = {};
    Object.keys(PLAT.s || {}).forEach(function (k) { DICT[k] = PLAT.s[k]; });
    Object.keys(COLORS).forEach(function (k) { DICT[k] = COLORS[k]; });
    ['trust.fabric_title','trust.fabric_text','trust.inspect_title','trust.inspect_text','trust.exchange_title','trust.exchange_text','trust.delivery_title','trust.delivery_text','home.categories_title','home.suits_title','home.grid_title','nav.view_all'].forEach(function (k) {
      var a = (I18N.ar || {})[k], e = (I18N.en || {})[k];
      if (a && e) DICT[a.trim()] = e;
    });
    return DICT;
  }
  function trCore(c) {
    var d = dict(), m;
    if (d[c]) return d[c];
    if ((m = c.match(/^(:\s*)([\s\S]+)$/))) return m[1] + trCore(m[2]);
    if ((m = c.match(/^([^:]+?)\s*:\s*([\s\S]+)$/)) && d[m[1].trim()]) return d[m[1].trim()] + ': ' + trCore(m[2].trim());
    if ((m = c.match(/^من\s*(\d+)\s*إلى\s*(\d+)\s*كجم$/))) return m[1] + ' to ' + m[2] + ' kg';
    if ((m = c.match(/^(\d+)\s*سم$/))) return m[1] + ' cm';
    return c.replace(/ج\.م/g, 'EGP');
  }
  function tr(s) {
    var m = String(s).match(/^(\s*)([\s\S]*?)(\s*)$/);
    return m[2] ? m[1] + trCore(m[2]) + m[3] : s;
  }
  function arText(e) {
    var w = D.createTreeWalker(e, NodeFilter.SHOW_TEXT), n, out = '';
    while ((n = w.nextNode())) { var r = ORIG.get(n); out += (r && r.t && n.nodeValue === r.t) ? r.o : n.nodeValue; }
    return out;
  }
  function swapVal(store, key, cur, set) {
    var r = store.get(key);
    if (r && (cur === r.t || cur === r.o)) { var want = lang === 'en' ? r.t : r.o; if (cur !== want) set(want); return; }
    if (!AR_RE.test(cur)) { if (r) store.set(key, null); return; }
    var tv = tr(cur);
    if (tv === cur) { if (r) store.set(key, null); return; }
    store.set(key, { o: cur, t: tv });
    if (lang === 'en') set(tv);
  }
  function htmlSwap(e, en) {
    if (!e) return;
    if (e.__o === undefined || (e.innerHTML !== e.__s && e.innerHTML !== e.__o)) { e.__o = e.innerHTML; e.__s = e.__o; }
    if (lang === 'en' && en != null) { if (e.innerHTML === e.__o) { e.innerHTML = en; e.__s = e.innerHTML; } }
    else if (e.innerHTML !== e.__o) e.innerHTML = e.__o;
  }
  function swapText() {
    var MANAGED = /\/(collections|pages)\//.test(location.pathname);
    var w = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (n) {
      var p = n.parentElement; if (!p || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(p.tagName) || p.closest('[data-l]')) return;
      if (MANAGED && p.closest('.ql-editor')) return;
      swapVal(ORIG, n, n.nodeValue, function (v) { n.nodeValue = v; });
    });
    $$('[placeholder],[aria-label],[title],[alt]').forEach(function (e) {
      if (e.closest('[data-l]')) return;
      var rec = AORIG.get(e); if (!rec) { rec = {}; AORIG.set(e, rec); }
      ATTRS.forEach(function (a) {
        if (!e.hasAttribute(a) || e.hasAttribute('data-t-' + (a === 'placeholder' ? 'ph' : a === 'aria-label' ? 'aria' : a))) return;
        var st = rec[a] || (rec[a] = new WeakMap());
        swapVal(st, e, e.getAttribute(a), function (v) { e.setAttribute(a, v); });
      });
    });
    var sl = slug(), path = location.pathname;
    if (/\/collections\//.test(path)) {
      var q = $('main.collection_container > .ql-editor'); if (q && PLAT.intro && sl in PLAT.intro) htmlSwap(q, PLAT.intro[sl]);
    } else if (/\/pages\//.test(path)) {
      var pg = $('.page_content .ql-editor'); if (pg && PLAT.pages && PLAT.pages[sl]) htmlSwap(pg, PLAT.pages[sl]);
    }
  }
  function setName(e, s) {
    var p = PROD[s];
    if (!e.hasAttribute('data-ar-txt')) e.setAttribute('data-ar-txt', e.textContent.trim());
    e.textContent = lang === 'en' && p && p.name ? p.name : e.getAttribute('data-ar-txt');
  }
  function productTexts() {
    var s = slug(), p = PROD[s];
    if (!isProduct()) return;
    ['[data-pname-h1]', '[data-pname-bar]', '[data-pname-crumb]'].forEach(function (sel) { $$(sel).forEach(function (e) { setName(e, s); }); });
    var sub = $('[data-psub]');
    if (sub) {
      var ps = '';
      try { var pd = nextData(); ps = ((pd.product.product_theme_data || {}).subtitle_en) || ''; } catch (e) {}
      var txt = lang === 'en' ? ((p && p.sub) || ps) : '';
      sub.textContent = txt; sub.hidden = !txt;
    }
    var ar = $('[data-desc-ar]'), en = $('[data-desc-en-body]');
    if (ar && en) {
      var d = (p && p.desc) || '';
      try { d = d || ((nextData().product.product_theme_data || {}).description_en) || ''; } catch (e) {}
      if (lang === 'en' && d) { if (!en.innerHTML) en.innerHTML = d; en.hidden = false; ar.hidden = true; }
      else { en.hidden = true; ar.hidden = false; }
    }
    var sv = $('[data-save-wrap]'); if (sv) sv.hidden = false;
    var fit = $('[data-fit]'); if (fit) fit.hidden = !fit.children.length;
  }
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-rl-lang-btn]');
    if (b) { ev.preventDefault(); applyLang(lang === 'en' ? 'ar' : 'en', true); closeDrawer(); }
  });

  /* ---------- announcement + header ---------- */
  var annTimer;
  function ann() {
    var list = $('[data-rl-ann]'); if (!list || list.__on) return; list.__on = 1;
    var items = $$('.rl-ann__item', list), i = 0;
    if (items.length < 2 || REDUCED) return;
    annTimer = setInterval(function () {
      if (!MOBILE.matches) return;
      items[i].classList.remove('is-on'); i = (i + 1) % items.length; items[i].classList.add('is-on');
    }, 5000);
  }
  function headerState() {
    var top = $('#rl-top'); if (!top) return;
    var clear = !!$('.rl-hero') && W.scrollY < 40 && !D.body.classList.contains('rl-menu-open');
    top.classList.toggle('is-clear', clear);
  }
  function openDrawer() {
    var d = $('#eo-mobile-menu'), o = $('#eo-mobile-overlay'), b = $('#eo-menu-btn'); if (!d) return;
    d.classList.add('is-open'); if (o) o.hidden = false; if (b) b.setAttribute('aria-expanded', 'true');
    H.classList.add('rl-lock');
  }
  function closeDrawer() {
    var d = $('#eo-mobile-menu'), o = $('#eo-mobile-overlay'), b = $('#eo-menu-btn'); if (!d) return;
    d.classList.remove('is-open'); if (o) o.hidden = true; if (b) b.setAttribute('aria-expanded', 'false');
    H.classList.remove('rl-lock');
  }
  D.addEventListener('click', function (ev) {
    var tg = ev.target;
    if (tg.closest && tg.closest('#eo-menu-btn')) openDrawer();
    else if (tg.closest && (tg.closest('#eo-mobile-close') || tg.closest('#eo-mobile-overlay') || tg.closest('.rl-drawer__nav a'))) closeDrawer();
  });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

  /* ---------- sliders, carousels, accordion ---------- */
  function index(track) {
    var w = track.clientWidth || 1;
    return Math.round(Math.abs(track.scrollLeft) / w);
  }
  function goTo(track, i) {
    var sl = track.children[i]; if (!sl) return;
    var sign = H.dir === 'rtl' ? -1 : 1;
    track.scrollTo({ left: sign * sl.offsetLeft - sign * track.children[0].offsetLeft * 0 , behavior: REDUCED ? 'auto' : 'smooth' });
  }
  function setDots(dots, i) { dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); }); }
  function heroSlider() {
    $$('[data-rl-slider]').forEach(function (s) {
      if (s.__on) return; s.__on = 1;
      var tr = $('.rl-hero__track', s), dots = $$('.rl-dot', s), n = tr.children.length, timer;
      function sync() { setDots(dots, index(tr)); }
      tr.addEventListener('scroll', function () { clearTimeout(timer); timer = setTimeout(sync, 80); }, { passive: true });
      dots.forEach(function (d, k) { d.addEventListener('click', function () { goTo(tr, k); }); });
      if (n > 1 && !REDUCED) setInterval(function () { if (D.hidden) return; goTo(tr, (index(tr) + 1) % n); }, 6000);
    });
  }
  function carousels() {
    $$('[data-rl-carousel]').forEach(function (c) {
      if (c.__on) return; c.__on = 1;
      var tr = $('.rl-track', c) || $('.rl-plist__track', c) || $('ul,div[class*=track]', c);
      if (!tr) return;
      function step(dir) { var w = (tr.firstElementChild ? tr.firstElementChild.getBoundingClientRect().width : tr.clientWidth / 2) + 16; tr.scrollBy({ left: dir * w * (H.dir === 'rtl' ? -1 : 1), behavior: REDUCED ? 'auto' : 'smooth' }); }
      var p = $('[data-rl-prev]', c), n = $('[data-rl-next]', c);
      if (p) p.addEventListener('click', function () { step(-1); });
      if (n) n.addEventListener('click', function () { step(1); });
      function fit() { var h = $('.rl-sechead', c); if (h) h.classList.toggle('is-fit', tr.scrollWidth <= tr.clientWidth + 2); }
      fit(); W.addEventListener('resize', fit); W.addEventListener('load', fit); setTimeout(fit, 1500);
    });
  }
  function accordions() {
    $$('[data-rl-acc]').forEach(function (a) {
      if (a.__on) return; a.__on = 1;
      a.addEventListener('toggle', function (e) {
        if (!e.target.open) return;
        $$('details', a).forEach(function (d) { if (d !== e.target && d.hasAttribute('data-single')) d.open = false; });
      }, true);
    });
  }

  /* ---------- gallery + lightbox ---------- */
  function gallery() {
    $$('[data-rl-gal]').forEach(function (g) {
      if (g.__on) return; g.__on = 1;
      var tr = $('[data-gallery-track]', g), dots = $$('[data-dot-index]', g), thumbs = $$('[data-thumb]', g);
      var slides = $$('.rl-gal__slide', g), timer;
      function mark(i) { setDots(dots, i); thumbs.forEach(function (x) { x.classList.toggle('is-on', +x.getAttribute('data-thumb') === i); }); }
      tr.addEventListener('scroll', function () { clearTimeout(timer); timer = setTimeout(function () { mark(index(tr)); }, 80); }, { passive: true });
      dots.forEach(function (d) { d.addEventListener('click', function () { goTo(tr, +d.getAttribute('data-dot-index')); }); });
      thumbs.forEach(function (x) { x.addEventListener('click', function () { var i = +x.getAttribute('data-thumb'); goTo(tr, i); mark(i); }); });
      slides.forEach(function (s, i) { s.addEventListener('click', function () { openLb(slides, i); }); });
    });
  }
  var lbState = { list: [], i: 0 };
  function lb() { return $('[data-lightbox]'); }
  function openLb(slides, i) {
    var box = lb(); if (!box) return;
    lbState.list = slides.map(function (s) { return s.getAttribute('data-src') || ''; }); lbState.i = i;
    box.hidden = false; box.classList.add('is-open'); H.classList.add('rl-lock'); showLb();
  }
  function showLb() {
    var box = lb(), src = lbState.list[lbState.i] || '', img = $('[data-lightbox-img]', box), vid = $('[data-lightbox-video]', box);
    var isV = /\.(mp4|webm)(\?|$)/i.test(src);
    img.hidden = isV; vid.hidden = !isV;
    if (isV) { vid.src = src; vid.play && vid.play().catch(function () {}); } else { vid.pause && vid.pause(); img.src = src; }
    $('[data-lightbox-counter]', box).textContent = (lbState.i + 1) + ' / ' + lbState.list.length;
  }
  function closeLb() {
    var box = lb(); if (!box || box.hidden) return;
    var v = $('[data-lightbox-video]', box); if (v) { v.pause(); v.removeAttribute('src'); }
    box.classList.remove('is-open'); box.hidden = true; H.classList.remove('rl-lock');
  }
  D.addEventListener('click', function (e) {
    var tg = e.target; if (!tg.closest) return;
    if (tg.closest('[data-lightbox-close]') || tg.matches('[data-lightbox]')) closeLb();
    else if (tg.closest('[data-lightbox-next]')) { lbState.i = (lbState.i + 1) % lbState.list.length; showLb(); }
    else if (tg.closest('[data-lightbox-prev]')) { lbState.i = (lbState.i - 1 + lbState.list.length) % lbState.list.length; showLb(); }
  });
  D.addEventListener('keydown', function (e) {
    var box = lb(); if (!box || box.hidden) return;
    if (e.key === 'Escape') closeLb();
    var fwd = H.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight', back = H.dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    if (e.key === fwd) { lbState.i = (lbState.i + 1) % lbState.list.length; showLb(); }
    if (e.key === back) { lbState.i = (lbState.i - 1 + lbState.list.length) % lbState.list.length; showLb(); }
  });

  /* ---------- video (lazy, muted loops) ---------- */
  var vio;
  function videos() {
    $$('[data-rl-video]').forEach(function (v) {
      if (v.__on) return; v.__on = 1;
      if (REDUCED || SAVE) { v.removeAttribute('autoplay'); v.removeAttribute('src'); try { v.pause(); } catch (e) {} v.classList.add('is-still'); return; }
      if (!('IntersectionObserver' in W)) return;
      vio = vio || new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          var v = en.target;
          if (en.isIntersecting) {
            var src = (MOBILE.matches && v.getAttribute('data-src-m')) || v.getAttribute('data-src');
            if (src && !v.getAttribute('src')) v.src = src;
            v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {});
          } else if (!v.paused) v.pause();
        });
      }, { threshold: 0.25 });
      if (v.getAttribute('data-src') || v.getAttribute('src')) vio.observe(v);
    });
  }

  /* ---------- hydration of product cards from the public API ---------- */
  function money(n) { return Number(n).toLocaleString('en-US'); }
  function dots(p) {
    try {
      var vs = p.variations || p.variants || [], cv = null;
      vs.forEach(function (v) { if (!cv && /colou?r|لون/i.test(String(v.name || v.title || ''))) cv = v; });
      var props = cv && (cv.props || cv.values || cv.options) || [];
      props = props.filter(function (x) { return x && /^(#|rgb)/i.test(String(x.value || x.color || '')); });
      if (!props.length) return '';
      return '<ul class="rl-swatches" aria-hidden="true">' + props.slice(0, 6).map(function (x) { return '<li class="rl-swatch" style="background:' + esc(x.value || x.color) + '"></li>'; }).join('') +
        (props.length > 6 ? '<li class="rl-swatch-more">+' + (props.length - 6) + '</li>' : '') + '</ul>';
    } catch (e) { return ''; }
  }
  function cardHtml(p) {
    var sale = p.sale_price && p.sale_price < p.price, now = sale ? p.sale_price : p.price;
    var img = p.thumb || (p.images && p.images[0]) || '', hov = '';
    var c = '<span class="rl-cur">' + esc(W.__rlCur || 'ج.م') + '</span>';
    return '<article class="rl-card" data-slug="' + esc(p.slug) + '">' +
      '<a class="rl-card__media" href="/products/' + esc(p.slug) + '" aria-label="' + esc(p.name) + '">' +
      '<img class="rl-card__img" src="' + esc(img) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async" width="800" height="1000">' +
      (hov ? '<img class="rl-card__img rl-card__img--hover" src="' + esc(hov) + '" alt="" loading="lazy" decoding="async" width="800" height="1000" aria-hidden="true">' : '') + '</a>' +
      '<div class="rl-card__body"><h3 class="rl-card__name"><a href="/products/' + esc(p.slug) + '" data-pname="' + esc(p.slug) + '">' + esc(p.name) + '</a></h3>' +
      '<div class="rl-price' + (sale ? ' rl-price--sale' : '') + '" data-price><span class="rl-price__now"><bdi>' + money(now) + '</bdi> ' + c + '</span>' +
      (sale ? '<s class="rl-price__old"><bdi>' + money(p.price) + '</bdi> ' + c + '</s>' : '') + '</div>' +
      '</div>' + dots(p) +
      '<button type="button" class="rl-card__quick" data-quick="' + esc(p.id) + '"><span data-l="ar">' + esc(I18N.ar['product.card_cta']) + '</span><span data-l="en">' + esc(I18N.en['product.card_cta']) + '</span></button></article>';
  }
  function hydrate() {
    $$('[data-rl-hydrate]').forEach(function (box) {
      if (box.__on) return; box.__on = 1;
      var slugs = (box.getAttribute('data-slugs') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      var url = API + '/products?limit=20' + (slugs.length ? '&filter=slug||$in||' + encodeURIComponent(slugs.join(',')) : '&sort=position,DESC');
      fetch(url).then(function (r) { return r.json(); }).then(function (res) {
        var list = Array.isArray(res) ? res : (res.data || res.items || []);
        if (slugs.length) list.sort(function (a, b) { return slugs.indexOf(a.slug) - slugs.indexOf(b.slug); });
        if (!list.length) return;
        var wantSave = box.getAttribute('data-saving') === '1';
        box.innerHTML = list.map(function (p) {
          var h = cardHtml(p);
          if (wantSave && p.sale_price && p.sale_price < p.price) {
            var sv = money(p.price - p.sale_price);
            h = h.replace('</article>', '<p class="rl-card__save"><span data-l="ar">' + esc(I18N.ar['home.saving_line'].replace('{amount}', sv)) + '</span><span data-l="en">' + esc(I18N.en['home.saving_line'].replace('{amount}', sv)) + '</span></p></article>');
          }
          return h;
        }).join('');
        translate(box);
      }).catch(function () {});
    });
  }
  D.addEventListener('click', function (e) {
    var q = e.target.closest && e.target.closest('[data-quick]');
    if (!q) return;
    e.preventDefault();
    q.dispatchEvent(new CustomEvent('quick-add', { bubbles: true, detail: { productId: q.getAttribute('data-quick') } }));
  });

  /* ---------- product page ---------- */
  var pop, lastFocus, bar, adding, cartPop, products = {};
  function details() { return $('.p_details_container'); }
  function target() { var d = details(); return d && ($('.product_form_checkout', d) || $('.checkout_btn', d) || $('.button_variations_container', d)); }
  function inView(e, top, bottom) { if (!e) return false; var r = e.getBoundingClientRect(); return r.height > 0 && r.bottom > top && r.top < bottom; }
  function buyBar() {
    bar = $('[data-rl-buybar]'); if (!bar) return;
    if (!bar.__on) {
      bar.__on = 1;
      var b = $('.rl-buybar__btn', bar);
      if (b) b.addEventListener('click', function (e) {
        var t0 = target(); if (t0) { e.preventDefault(); e.stopImmediatePropagation(); t0.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      }, true);
    }
    updateBar();
  }
  function updateBar() {
    if (!bar) return;
    var d = details(), vh = W.innerHeight, h = bar.offsetHeight || 64;
    var show = isProduct() && MOBILE.matches && !!d && !pop && !cartPop &&
      !inView($('.product_form_checkout', d), 0, vh) &&
      !inView($('.checkout_btn', d), vh - h - 8, vh) &&
      !inView($('.rl-cart-btn', d), vh - h - 8, vh) &&
      !/^(INPUT|TEXTAREA|SELECT)$/.test((D.activeElement || {}).tagName || '') && W.scrollY > 300;
    bar.classList.toggle('is-on', show);
    bar.setAttribute('aria-hidden', show ? 'false' : 'true');
  }
  function sizeTables() { var d = details(); return d ? $$('.product_description table', d) : []; }
  function ensureSizeBtn() {
    var d = details(); if (!d) return;
    var ex = $('.rl-size-btn', d);
    if (ex) { if (!ex.querySelector('[data-l]')) ex.innerHTML = '<span data-l="ar">' + esc(I18N.ar['product.size_button']) + '</span><span data-l="en">' + esc(I18N.en['product.size_button']) + '</span>'; return; }
    var sizes = $('.button_variations_container', d); if (!sizes || !sizeTables().length) return;
    var wrap = sizes.closest('[id^="headlessui-radiogroup"]') || sizes;
    var b = el('button', 'rl-size-btn'); b.type = 'button'; b.setAttribute('aria-haspopup', 'dialog');
    b.innerHTML = '<span data-l="ar">' + esc(I18N.ar['product.size_button']) + '</span><span data-l="en">' + esc(I18N.en['product.size_button']) + '</span>';
    b.addEventListener('click', openPop);
    wrap.parentNode.insertBefore(b, wrap.nextSibling);
  }
  function openPop() {
    var tables = sizeTables(); if (!tables.length || pop) return;
    lastFocus = D.activeElement;
    pop = el('div', 'rl-pop');
    var box = el('div', 'rl-pop__box'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', t('product.size_popup_title'));
    var head = el('div', 'rl-pop__head'), close = el('button', 'rl-pop__x', '✕');
    close.type = 'button'; close.setAttribute('aria-label', t('cart.close')); close.addEventListener('click', closePop);
    head.appendChild(el('h2', 'rl-pop__title', t('product.size_popup_title'))); head.appendChild(close);
    var body = el('div', 'rl-pop__body');
    tables.forEach(function (tb) {
      var cap = tb.previousElementSibling;
      if (tables.length > 1 && cap && cap.tagName === 'P' && cap.querySelector('strong')) body.appendChild(el('h3', 'rl-pop__cap', cap.textContent.trim()));
      var c = tb.cloneNode(true); c.className = 'rl-pop__table'; body.appendChild(c);
    });
    body.appendChild(el('p', 'rl-pop__note', t('product.size_popup_note')));
    box.appendChild(head); box.appendChild(body); pop.appendChild(box);
    pop.addEventListener('click', function (e) { if (e.target === pop) closePop(); });
    D.body.appendChild(pop); H.classList.add('rl-lock');
    D.addEventListener('keydown', popKey); close.focus(); updateBar();
  }
  function closePop() {
    if (!pop) return; pop.remove(); pop = null; H.classList.remove('rl-lock');
    D.removeEventListener('keydown', popKey); if (lastFocus && lastFocus.focus) lastFocus.focus(); updateBar();
  }
  function popKey(e) { if (e.key === 'Escape') closePop(); }

  var OOS = /نفذ|نفد|غير متوفر|out of stock|sold out/i;
  function ensureBadge() {
    var d = details(); if (!d) return;
    var row = $('.rl-pd', D) || $('.ab-pd-price-rating-row', d); if (!row) return;
    var b = $('.rl-stock'); 
    if (!b) {
      b = el('p', 'rl-stock');
      b.innerHTML = '<span data-l="ar">' + esc(I18N.ar['product.stock_badge']) + '</span><span data-l="en">' + esc(I18N.en['product.stock_badge']) + '</span>';
      var chips = $('.rl-chips', row);
      row.insertBefore(b, chips ? chips.nextSibling : null);
    }
    var form = $('form', d), btn = $('.checkout_btn', d) || $('.form_checkout_btn', d);
    b.hidden = !!((btn && btn.disabled) || (form && OOS.test(form.textContent || '')));
  }
  function ensureMeas() {
    var d = details(); if (!d || $('.rl-meas', d)) return;
    var S = window.RL_SIZES || {}, sl = slug(), top = null, pants = null;
    if (/sweatpants/.test(sl)) pants = 'sweatpants';
    else if (/crewneck/.test(sl)) top = 'crewneck';
    else if (/hoodie/.test(sl)) top = 'hoodie';
    if (/tracksuit/.test(sl)) pants = 'sweatpants';
    if ((top && !S[top]) || (pants && !S[pants]) || (!top && !pants)) return;
    var fe = $('[data-fit]'), fitSize = (fe && fe.getAttribute('data-size')) || '';
    function tbl(key, wk, lk, partKey) {
      var rows = S[key], max = (top && pants && key === 'hoodie') ? 5 : rows.length, h = '';
      if (partKey) h += '<p class="rl-meas__part"><span data-l="ar">' + esc(I18N.ar[partKey]) + '</span><span data-l="en">' + esc(I18N.en[partKey]) + '</span></p>';
      function th(k) { return '<th><span data-l="ar">' + esc(I18N.ar[k]) + '</span><span data-l="en">' + esc(I18N.en[k]) + '</span></th>'; }
      h += '<table><thead><tr>' + th('product.meas_size') + th(wk) + th(lk) + '</tr></thead><tbody>';
      rows.slice(0, max).forEach(function (r) { h += '<tr' + (String(r[0]) === fitSize ? ' class="is-model"' : '') + '><td>' + esc(String(r[0])) + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; });
      return h + '</tbody></table>';
    }
    var box = el('div', 'rl-meas'), h = '<h3 class="rl-meas__h"><span data-l="ar">' + esc(I18N.ar['product.meas_title']) + '</span><span data-l="en">' + esc(I18N.en['product.meas_title']) + '</span></h3>';
    h += '<p class="rl-meas__note"><span data-l="ar">' + esc(I18N.ar['product.meas_note']) + '</span><span data-l="en">' + esc(I18N.en['product.meas_note']) + '</span></p>';
    if (top) h += tbl(top, 'product.meas_width', 'product.meas_length', pants ? 'product.meas_top' : '');
    if (pants) h += tbl('sweatpants', 'product.meas_waist', 'product.meas_plen', top ? 'product.meas_pants' : '');
    box.innerHTML = h;
    var anchor = $('.rl-trustrow', d); if (!anchor) return;
    anchor.parentNode.insertBefore(box, anchor.nextSibling);
    applyLang(lang, false);
  }
  /* product videos: muted loops under the order block, per product slug */
  var PVIDEOS = {
    'melton-oversized-hoodie': [['{{u:gallery/hoodies-three-colours-split.mp4}}', '{{u:posters/hoodies-three-colours-split.webp}}'], ['{{u:loops/hoodies-lookbook.mp4}}', '{{u:posters/hoodies-lookbook.webp}}']],
    'melton-oversized-hoodie-tracksuit': [['{{u:gallery/hoodie-tracksuit-light-grey-seated.mp4}}', '{{u:posters/hoodie-tracksuit-light-grey-seated.webp}}'], ['{{u:gallery/hoodie-tracksuit-light-grey-turn.mp4}}', '{{u:posters/hoodie-tracksuit-light-grey-turn.webp}}']],
    'melton-crewneck-sweatshirt': [['{{u:gallery/crewneck-three-colours-split.mp4}}', '{{u:posters/crewneck-three-colours-split.webp}}'], ['{{u:gallery/crewneck-lookbook-black-light-grey.mp4}}', '{{u:posters/crewneck-lookbook-black-light-grey.webp}}']],
    'melton-crewneck-sweatshirt-tracksuit': [['{{u:gallery/crewneck-lookbook-black-light-grey.mp4}}', '{{u:posters/crewneck-lookbook-black-light-grey.webp}}']],
    'melton-wide-leg-sweatpants': [['{{u:loops/fabric-fleece-inside.mp4}}', '{{u:posters/fabric-fleece-inside.webp}}']]
  };
  function ensureVideos() {
    var d = details(); if (!d || $('.rl-pvid', d)) return;
    var list = PVIDEOS[slug()]; if (!list) return;
    var box = el('div', 'rl-pvid' + (list.length === 1 ? ' is-single' : ''));
    list.forEach(function (x) {
      var v = el('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('data-rl-video', '');
      v.setAttribute('data-src', x[0]); v.poster = x[1];
      box.appendChild(v);
    });
    d.appendChild(box); videos();
  }

  function ensureTrust() {
    var d = details(); if (!d || $('.rl-trustrow', d)) return;
    var btn = $('.product_form_checkout .form_checkout_btn', d) || $('.checkout_btn', d); if (!btn) return;
    var ic = ['1796853965942799317', '1796853917836661407', '1796853942751666338'], box = el('div', 'rl-trustrow');
    var ul = el('ul'); 
    for (var i = 0; i < 3; i++) {
      var li = el('li');
      li.innerHTML = '<img src="https://files.easy-orders.net/' + ic[i] + '.png" alt="" width="22" height="22" loading="lazy"><span data-l="ar">' + esc(I18N.ar['product.trust_row.' + i]) + '</span><span data-l="en">' + esc(I18N.en['product.trust_row.' + i]) + '</span>';
      ul.appendChild(li);
    }
    box.appendChild(ul);
    var dl = el('p', 'rl-delivery');
    dl.innerHTML = '<span data-l="ar">' + esc(I18N.ar['product.delivery_line']) + '</span><span data-l="en">' + esc(I18N.en['product.delivery_line']) + '</span>';
    box.appendChild(dl);
    var wrap = btn.parentNode; wrap.parentNode.insertBefore(box, wrap.nextSibling);
  }

  /* add to cart next to the one-page order form */
  function pageData(doc) { var s = doc.getElementById('__NEXT_DATA__'); return s ? JSON.parse(s.textContent).props.pageProps : null; }
  function loadProduct() {
    var key = slug(); if (products[key]) return Promise.resolve(products[key]);
    var d = pageData(D);
    if (d && d.product && d.product.slug === key) return Promise.resolve(products[key] = d);
    return fetch(location.pathname).then(function (r) { return r.text(); }).then(function (html) {
      var n = pageData(new DOMParser().parseFromString(html, 'text/html'));
      if (!n || !n.product || n.product.slug !== key) throw new Error('product');
      return (products[key] = n);
    });
  }
  function chosen(name) {
    var all = details().querySelectorAll('*'), best = '';
    for (var i = 0; i < all.length; i++) {
      var tx = arText(all[i]).trim();
      if (tx.indexOf(name + ':') === 0 && tx.length > name.length + 1 && (!best || tx.length < best.length) && all[i].offsetHeight) best = tx;
    }
    return best.slice(name.length + 1).trim();
  }
  function quantity() { var q = $('.in-product-quantity-counter p', details()); return Math.max(1, parseInt(q && q.textContent, 10) || 1); }
  function addToCart() {
    if (adding) return; adding = true;
    var btn = $('.rl-cart-btn', details()); if (btn) btn.disabled = true;
    var qty = quantity(), summary = '';
    loadProduct().then(function (data) {
      var p = data.product, picks = {};
      (p.variations || []).forEach(function (v) { picks[v.name] = chosen(v.name); });
      var variant = (p.variants || []).filter(function (v) { return v.variation_props.every(function (x) { return picks[x.variation] === x.variation_prop; }); })[0];
      if ((p.variants || []).length && !variant) throw new Error('variant');
      var guest = JSON.parse(localStorage.getItem('guest-id')).state.guestId;
      if (!guest) throw new Error('guest');
      var body = { product_id: p.id, quantity: qty, guest_id: guest, metadata: {} };
      if (variant) body.variant_id = variant.id;
      var headers = { 'Content-Type': 'application/json' };
      if (data.currencyId) { headers['Currency-Id'] = data.currencyId; headers.currencyId = data.currencyId; }
      summary = [lang === 'en' ? tr(p.name) : p.name].concat(Object.keys(picks).map(function (k) { return lang === 'en' ? tr(k) + ': ' + tr(picks[k]) : k + ': ' + picks[k]; })).join(' • ');
      return fetch(CART_URL, { method: 'POST', headers: headers, body: JSON.stringify(body) });
    }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); cartSheet(true, summary); })
      .catch(function () { cartSheet(false, t('cart.failed')); })
      .then(function () { adding = false; if (btn) btn.disabled = false; });
  }
  function cartSheet(ok, text) {
    if (cartPop) return;
    var title = ok ? t('cart.added') : t('cart.failed_title');
    cartPop = el('div', 'rl-pop'); var box = el('div', 'rl-pop__box');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', title);
    var head = el('div', 'rl-pop__head'), close = el('button', 'rl-pop__x', '✕'); close.type = 'button'; close.setAttribute('aria-label', 'x');
    head.appendChild(el('h2', 'rl-pop__title', title)); head.appendChild(close);
    var body = el('div', 'rl-pop__body'); body.appendChild(el('p', 'rl-pop__note', text));
    function done() { cartPop.remove(); cartPop = null; H.classList.remove('rl-lock'); D.removeEventListener('keydown', esc2); if (ok) location.reload(); else updateBar(); }
    function esc2(e) { if (e.key === 'Escape') done(); }
    if (ok) {
      var go = el('button', 'rl-btn rl-btn--red', t('cart.checkout')), more = el('button', 'rl-btn rl-btn--line', t('cart.continue'));
      go.type = more.type = 'button';
      go.addEventListener('click', function () { location.href = '/checkout'; }); more.addEventListener('click', done);
      body.appendChild(go); body.appendChild(more);
    }
    close.addEventListener('click', done); cartPop.addEventListener('click', function (e) { if (e.target === cartPop) done(); });
    D.addEventListener('keydown', esc2);
    box.appendChild(head); box.appendChild(body); cartPop.appendChild(box); D.body.appendChild(cartPop); H.classList.add('rl-lock'); close.focus(); updateBar();
  }
  function ensureCartBtn() {
    var d = details(); if (!d) return;
    var buy = $('.checkout_btn', d); if (!buy || !$('.in-product-quantity-counter', d)) return;
    var b = $('.rl-cart-btn', d);
    if (!b) {
      var native = $$('button', d).some(function (x) { var s = x.textContent.trim(); return s === 'أضف للسلة' || s === 'Add to cart'; });
      if (native) return;
      b = el('button', 'rl-btn rl-btn--line rl-cart-btn'); b.type = 'button';
      b.innerHTML = '<span data-l="ar">أضف للسلة</span><span data-l="en">Add to cart</span>';
      b.addEventListener('click', addToCart);
      var box = buy.parentNode; box.parentNode.insertBefore(b, box.nextSibling);
    }
    b.hidden = !!buy.disabled;
  }

  /* phone check (platform only checks length) */
  var PHONE_RE = /^01[0125][0-9]{8}$/, PHONES = 'input[name="phone"], input[name="phone_alt"]';
  var setValue = (Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value') || {}).set;
  function normPhone(v) {
    return String(v || '').replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 0x0660; })
      .replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 0x06F0; }).replace(/[\s\-‎‏]/g, '');
  }
  function phoneErr(input, show) {
    var box = input.closest('.relative') || input, e = box.parentNode && $('.rl-phone-err', box.parentNode);
    if (!show) { if (e) e.remove(); input.removeAttribute('aria-invalid'); return; }
    if (!e) { e = el('p', 'rl-phone-err', t('checkout.phone_error')); e.setAttribute('role', 'alert'); box.parentNode.insertBefore(e, box.nextSibling); }
    e.textContent = t('checkout.phone_error');
    input.setAttribute('aria-invalid', 'true');
  }
  function phoneBlocks(form) {
    var p = form && form.querySelector && form.querySelector('input[name="phone"]'); if (!p) return false;
    var n = normPhone(p.value);
    if (n !== p.value && setValue) { setValue.call(p, n); p.dispatchEvent(new Event('input', { bubbles: true })); }
    if (PHONE_RE.test(n)) { phoneErr(p, false); return false; }
    phoneErr(p, true); p.scrollIntoView({ behavior: 'smooth', block: 'center' }); p.focus({ preventScroll: true }); return true;
  }
  function stop(ev) { ev.preventDefault(); ev.stopImmediatePropagation(); ev.stopPropagation(); }
  try {
    W.addEventListener('input', function (ev) {
      var tg = ev.target; if (!tg || !tg.matches || !tg.matches(PHONES)) return;
      var n = normPhone(tg.value);
      if (n !== tg.value && setValue) { setValue.call(tg, n); tg.dispatchEvent(new Event('input', { bubbles: true })); }
      if (tg.name === 'phone' && PHONE_RE.test(n)) phoneErr(tg, false);
    }, true);
    W.addEventListener('submit', function (ev) { if (phoneBlocks(ev.target)) stop(ev); }, true);
    W.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest && ev.target.closest('button, input[type="submit"]');
      if (!b || !b.form || (b.type && b.type !== 'submit')) return;
      if (phoneBlocks(b.form)) stop(ev);
    }, true);
  } catch (e) {}

  /* ---------- run ---------- */
  var queued;
  var fio;
  function fades() {
    H.classList.add('rl-js');
    var els = $$('[data-fade]:not(.is-in),.rl-card:not(.is-in)');
    if (!('IntersectionObserver' in W) || REDUCED) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    fio = fio || new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); fio.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { if (!e.__f) { e.__f = 1; fio.observe(e); } });
    setTimeout(function () { els.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top < W.innerHeight) e.classList.add('is-in'); }); }, 1500);
  }
  function run() {
    queued = false;
    var safe = function (f) { try { f(); } catch (e) {} };
    safe(ann); safe(heroSlider); safe(carousels); safe(accordions); safe(gallery); safe(videos); safe(hydrate); safe(fades);
    safe(function () { translate(D); });
    safe(headerState);
    if (isProduct()) { safe(buyBar); safe(ensureSizeBtn); safe(ensureBadge); safe(ensureTrust); safe(ensureMeas); safe(ensureVideos); safe(ensureCartBtn); }
    else { if (bar) bar.classList.remove('is-on'); closePop(); }
  }
  function queue() { if (!queued) { queued = true; setTimeout(run, 150); } }
  var tick = false;
  function onScroll() { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; headerState(); updateBar(); }); } }

  lang = readLang(); applyLang(lang, false);
  W.addEventListener('scroll', onScroll, { passive: true });
  W.addEventListener('resize', onScroll);
  D.addEventListener('focusin', onScroll);
  D.addEventListener('focusout', function () { setTimeout(updateBar, 50); });
  function start() {
    run();
    new MutationObserver(queue).observe(D.body, { childList: true, subtree: true });
  }
  if (D.readyState === 'complete') setTimeout(start, 300);
  else W.addEventListener('load', function () { setTimeout(start, 300); });
  if (D.readyState !== 'loading') run(); else D.addEventListener('DOMContentLoaded', run);
})();
