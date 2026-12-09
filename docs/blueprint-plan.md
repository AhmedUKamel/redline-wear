# Blueprint vs. current store: differences and change plan

Source: `docs/reference/2026-11-30_store-blueprint-developer-checklist.pdf` (3 pages, Arabic, created 2026-11-30),
"Technical & CRO Store Blueprint". Compared on 2026-12-09 against the local `store/` files, the public store data
(`scripts/live-settings.py`) and mobile screenshots of the live homepage and the hoodie product page.

Legend: **OK** = already matches, **PARTIAL** = some of it is done, **GAP** = missing, **CONFLICT** = the blueprint
clashes with real data or with a rule, so a decision is needed first.

---

## 1. What the blueprint asks for (summary)

| # | Area | Requirement |
|---|---|---|
| 0 | Direction | COD-first store, **order form embedded in the product page**, a smart cart drawer for bundles, mobile-first and light. |
| 1.1 | Colors | Only 3: white `#FFFFFF` background, charcoal `#111111` header/footer, red `#DC2626` (or charcoal) buy buttons with white text. Buy button = most eye-catching element. |
| 1.2 | Domain/speed | Official domain + SSL, every image WebP, load in under 2 s on mobile data. |
| 1.3 | Announcement bar | Sticky, black, white text: «🔥 خصم إضافي + شحن مجاني عند طلب السوت الكاملة (هودي + سويت بانتس) \| المعاينة قبل الاستلام متاحة» |
| 1.4 | Header | Logo center or right, cart icon with counter on the left, exactly 4 links: الرئيسية — سوتس ميلتون كاملة — هوديز ميلتون — سويت بانتس. |
| 2 | Homepage (in this order) | 1) Hero: model in a melton suit; headline «Redline Winter Drop — خامة ميلتون تقيلة تعيش معاك»; sub «قَصّة مظبوطة، خامة قطن ميلتون مبطنة ضد الوبر، وتقفيل يليق بيك»; CTAs «تسوّق السوتس الكاملة» (primary) + «تصفح الهوديز والسويت بانتس» (secondary). 2) Trust bar, 4 icons: ميلتون قطن 100% ضد الوبر / معاينة قبل الدفع / استبدال واسترجاع مجاني 14 يوم / توصيل 2–4 أيام. 3) Category grid, 3 cards (3 columns desktop, swipe mobile), suits card with red badge «الأكثر توفيرًا». 4) Featured bundles with before/after price and saving in EGP. 5) Best sellers, 6–8 items, 2 columns on mobile, color swatches. 6) Fabric macro shot + 4–6 real customer review screenshots. |
| 3 | Product page (top to bottom) | 1) Gallery: model front, back, inside-fabric close-up, fit photo with model height/weight/size. 2) Name in Arabic **and** English, star rating, struck-through price + bold offer price, «متوفر في المخزن — جاهز للشحن» badge. 3) Large size buttons M–3XL, sold-out sizes hidden/greyed; «📏 جدول المقاسات بالوزن والطول» button opening a popup. 4) Embedded COD form on the page + sticky bottom button «اطلب الآن — الدفع عند الاستلام» that scrolls to the form. |
| 4 | AOV engine | 1) Quantity breaks above the form: 1 piece / 2 pieces (15% off the 2nd, «الأكثر طلبًا») / 3 pieces (25% off + free shipping), color and size per piece. 2) Cross-sell «كمّل الطقم ووفّر 150 جنيه» on hoodie and sweatpants pages (checkbox adds the matching piece). 3) Up-sell on the hoodie page, red-framed option «رقّي طلبك للسوت الكاملة … + شحن مجاني». 4) Post-purchase one-click upsell, 3-minute timer, 30% off an extra piece, no extra shipping. |
| 5 | Checkout | Only 4 fields: full name, mobile (11-digit validation), governorate (dropdown tied to shipping prices), detailed address. **No email, no postcode.** Order summary: subtotal, discount in green, shipping (or «مجاني»), total above the confirm button. Automatic WhatsApp confirmation after the order. |
| 6 | Tracking | Meta Pixel + Conversions API (CAPI) + TikTok Pixel. |

---

## 2. Differences (current state vs. blueprint)

### 2.1 Branding and global setup
| Item | Blueprint | Now | Status |
|---|---|---|---|
| Body background | `#FFFFFF` | Store "Website Color" `#ffffff`, theme body default white | OK |
| Header / footer / announcement bg | `#111111` | Theme palette `hd_bg`, `ft_bg`, `ann_bg` = `#111111` | OK |
| Store Settings "Header Color" | `#111111` | `#000000` (`brand.yaml colors.header`) | PARTIAL (theme overrides it; align for consistency) |
| Buy / cart buttons | `#DC2626` bg, white text | `buy_btn_*` and `crt_btn_*` empty, so theme default **black** button (screenshot) | GAP |
| `brand.yaml` accent color | `#DC2626` | empty | GAP |
| Domain + SSL | official domain | `redline-wear.com`, SSL Full, Always HTTPS, http→https 301 (blueprint's `redline-eg.com` was only a suggestion) | OK |
| WebP images | all images | all product and category images are WebP | OK (homepage media still to be made) |
| Load time < 2 s | target | not measured | GAP (measure after homepage is built) |
| Announcement bar | black, white text, sticky, given text | `#111111`/white marquee with 2 lines, same promise reworded | PARTIAL: wording differs; stickiness not verified |
| Header links | 4: Home + 3 categories | 3 category links; home only via the logo | GAP (add «الرئيسية») |
| Category naming | «سوتس ميلتون كاملة» | «أطقم ميلتون كاملة» (chosen 2026-12-08) | CONFLICT: keep ours unless you want to rename |
| Logo / cart | logo center or right, cart left with counter | logo center, cart left with counter | OK |

### 2.2 Homepage
Local `home/home-builder.yaml` is empty (`draft`), but the live page already has sections that were set in the dashboard.

| # | Section | Live now | Status |
|---|---|---|---|
| 1 | Hero banner | **EasyOrders demo slider: "UP TO 60% OFF FOR ALL TRAVEL BAGGAGE / SHOP NOW"** (orange). Header turns orange over it. | GAP, **urgent** (wrong content on the live store) |
| 2 | Trust bar | Present with the blueprint's 4 texts, but **placeholder icons** and spelling «الأستبدال والأسترجاع» / «أستبدال وأسترجاع» (should be «الاستبدال والاسترجاع»). Stacked vertically, not a horizontal bar. | PARTIAL |
| 3 | Category grid | Present, swipe on mobile, real-photo thumbnails | PARTIAL: no «الأكثر توفيرًا» badge on suits |
| 4 | Featured bundles | Missing | GAP |
| 5 | Best sellers | Missing | GAP (only 5 products exist; blueprint wants 6–8) |
| 6 | Fabric + reviews | Missing; no macro photo, no review screenshots | GAP (needs real assets) |
| — | Footer | Newsletter e-mail signup; payment icons show Visa/Mastercard/Meeza/Vodafone Cash | CONFLICT: store is COD only, icons promise card payment |

### 2.3 Product page (checked on `melton-oversized-hoodie`)
| Item | Blueprint | Now | Status |
|---|---|---|---|
| Gallery | front, back, inside close-up, fit photo | 1 front photo per color (8 colors = 8 photos) | GAP (needs new photos) |
| Fit info | model 180 cm / 78 kg / wears L | none | GAP (needs real model data) |
| Name | Arabic + English | Arabic only | GAP (decision) |
| Rating | stars «4.9 ★ — 120+» | no reviews («لا توجد تقييمات بعد») | CONFLICT: only real reviews can be shown (see §4) |
| Price | struck-through + offer price | single price, `sale_price` empty on all 5 products | GAP (decision: real compare price) |
| Stock badge | «متوفر في المخزن — جاهز للشحن» | none | GAP |
| Sizes | M, L, XL, 2XL, 3XL, sold-out greyed | M, L, XL, 2XL; `track_stock: false`, so nothing can grey out | PARTIAL (3XL is a product decision) |
| Size chart | popup button, by weight **and** height | table in the description, weight only (height missing); `size_guide_text` still `_open` | PARTIAL |
| Order form | embedded COD form on the page | «أضف للسلة» + «إتمام الطلب» link to a separate checkout (custom `sharp` theme) | GAP, **highest impact** |
| Sticky CTA | «اطلب الآن — الدفع عند الاستلام» | none; buy button black; `buy_now_text` empty | GAP |
| Color swatches | yes | yes (hex swatches on page and cards) | OK |

### 2.4 AOV engine
| Item | Now | Status |
|---|---|---|
| Quantity breaks 1/2/3 | `marketing/offers-bundles.yaml` empty, app not installed | GAP |
| Cross-sell «كمّل الطقم» | none | GAP + CONFLICT on price (below) |
| Up-sell to full suit | none; the suits exist as separate products | GAP |
| Post-purchase upsell | none; `thank-you-page.yaml` empty | GAP (feature availability to verify) |

**Price conflict.** The blueprint's numbers are examples (hoodie 650, suit 999 vs 1,300). Real prices:

| | Separately | Suit product | Saving now |
|---|---|---|---|
| Oversized hoodie 849 + wide-leg pants 790 | 1,639 | `melton-oversized-hoodie-tracksuit` 1,299 | 340 |
| Crewneck sweatshirt 790 + pants 790 | 1,580 | `melton-crewneck-sweatshirt-tracksuit` 1,249 | 331 |

So «كمّل الطقم ووفّر 150» would be *more expensive* than simply buying the suit (849 + 640 = 1,489 > 1,299).
The cross-sell should price the add-on so the total equals the suit price (pants for 450 → 1,299, «وفّر 340»),
or simply link to the suit. Same for the up-sell («رقّي طلبك للسوت الكاملة بـ 1,299»).
Quantity breaks on the hoodie: 2 pieces with 15% off the 2nd = 849 + 722 = 1,571; 3 pieces "25% off" is
ambiguous (off the 3rd piece or off the whole order?).

### 2.5 Checkout, shipping, operations
| Item | Now | Status |
|---|---|---|
| 4 fields only | built-in fields are exactly name, phone, governorate, address; `checkout-fields.yaml` `_open: [all]` | OK in principle; close the open point with "no extra fields" and verify live that e-mail is off |
| 11-digit phone validation | not verified | GAP (verify; may need custom JS) |
| Governorate prices | `shipping.yaml` empty, `default_shipping_price: 0` → **shipping currently free everywhere** | GAP (needs prices) |
| Order summary with green discount | not verified (no discounts exist yet) | GAP (verify after offers) |
| Payment | `payment-methods.yaml` `_open: [all]` | GAP: confirm COD only |
| WhatsApp confirmation | `integrations.yaml whatsapp_marketing: false` | GAP |
| Policies backing the trust claims | `store-info.yaml` `_open: [shipping_policy, cod_policy, return_policy]` | GAP (needed before promising "14-day free returns") |

### 2.6 Tracking
| Item | Now | Status |
|---|---|---|
| Meta Pixel + CAPI | `pixels.yaml` empty; live `fb_pixel` empty | GAP |
| TikTok Pixel | empty | GAP |

---

## 3. Change plan (ordered)

Each step follows `AGENTS.md`: write the local file first, show the diff, get approval per change, then apply
(API) or give a dashboard checklist; verify live before marking `synced`.

### Phase 0 — urgent fixes (no new assets needed)
1. **Remove the demo slider** ("TRAVEL BAGGAGE") from the homepage. Until the real hero exists, hide the slider or
   use a temporary banner built from existing product photos. *Dashboard: `#/home-builder`.*
2. **Fix trust-bar spelling** («الاستبدال والاسترجاع»، «استبدال واسترجاع مجاني خلال 14 يوم») and replace the
   placeholder icons with 4 simple line icons (white/red). *Dashboard.*
3. **Footer payment icons:** turn off `show_payment_icons` (or show a COD icon only) since cards are not accepted.
   *`theme.yaml` → dashboard.*
4. **Buy button color:** set palette `buy_btn_bg: #DC2626`, `buy_btn_text: #FFFFFF`, `buy_btn_border: #DC2626`;
   cart button stays charcoal (`crt_btn_bg: #111111`, text white). Add `accent: "#DC2626"` to `brand.yaml`,
   set Store Settings Header Color to `#111111`. Verify with `rendered-fonts.sh` screenshots.
5. **Header:** add «الرئيسية» as first link (custom link `/`), keep the 3 category links.
6. **Announcement bar:** replace text with the blueprint line (one line, marquee) or keep ours; confirm it stays
   sticky on scroll.

### Phase 1 — product page conversion (highest impact)
7. **Embedded COD form + sticky CTA.** The `sharp` theme uses cart → separate checkout. Options, in order of preference:
   a) a theme setting / product-page layout in `sharp` that shows the inline form (check `#/themes`, theme docs);
   b) EasyOrders product **landing page** (`show_landing_page`, `#/products/create/2`), which uses EO's inline order form;
   c) switch the product template to a built-in EO theme that has the inline form (big change: re-check fonts, labels).
   Then set `buy_now_text: «اطلب الآن — الدفع عند الاستلام»` on all 5 products (API) and add a sticky bottom
   button (custom JS/CSS via `#/upload-assets` + `header-code.html`, scrolls to the form).
8. **Size chart popup:** collect weight **and** height ranges (closes `size_guide_text`), add a
   «📏 جدول المقاسات بالوزن والطول» button that opens the table in a popup (custom JS/CSS); keep the table in the
   description as fallback (bold-first-row format).
9. **Stock badge** «متوفر — جاهز للشحن» via custom CSS/JS (or product description line) — only while true.
10. **Sale prices:** set `sale_price` + compare price on products only where a real previous price exists (API, full-object PATCH).
11. **Stock tracking** (optional): turn on `track_stock` + quantities so sold-out sizes grey out automatically.
12. **3XL:** add the size only if it is produced (API, size order kept).
13. **English names:** append an English line (e.g. «هودي ميلتون أوفر سايز — Melton Oversized Hoodie») if wanted; check name length limits.

### Phase 2 — homepage rebuild (`home/home-builder.yaml`)
14. Shoot/collect assets: hero photo (model in a suit, desktop 16:9 + mobile 4:5, room for text), fabric macro shot,
    4–6 real customer screenshots, back/close-up/fit photos per product. Check against `media-specs.yaml`, export WebP.
15. Build sections in this order: slider (hero with headline/sub-headline/CTA baked into the image, linked to
    `melton-tracksuits`; second CTA as a second slide or small banner to hoodies) → trust bar → category grid
    (add «الأكثر توفيرًا» badge on the suits thumbnail, rebuild with `category-thumbs.sh`) → product list
    "عروض السوتس" from `melton-tracksuits` → product list best sellers (2 columns) → fabric banner + reviews.
16. Measure mobile load time after the build (target < 2 s), compress anything heavy.

### Phase 3 — AOV engine (needs the Offers/Bundles app, `#/plugins`)
17. Confirm which EasyOrders apps exist on the plan: quantity offers (with per-piece variant choice), cross-sell,
    post-purchase upsell. Record findings in `docs/easyorders-guide.md`.
18. Fill `marketing/offers-bundles.yaml` with the agreed tiers per product (1 / 2 / 3 pieces), cross-sell pairs
    (hoodie ↔ wide-leg pants, sweatshirt ↔ wide-leg pants, matching color) and the up-sell to the suit, using real prices.
19. Thank-you page (`settings/thank-you-page.yaml`): texts + post-purchase offer if the feature exists.

### Phase 4 — checkout, shipping, ops, tracking
20. `checkout-fields.yaml`: no extra fields (close `_open`); verify e-mail/postcode are not shown; test 11-digit phone validation.
21. `payment-methods.yaml`: COD only.
22. `shipping.yaml`: price per governorate → `PATCH /shipping` (API, approval). Then free shipping only for the offers that promise it.
23. `store-info.yaml`: shipping, COD and 14-day return policies (must match the trust-bar promises).
24. WhatsApp order confirmation: choose the integration (EO app or webhook → WhatsApp provider); secrets in `.env`.
25. `pixels.yaml`: Meta Pixel ID + CAPI token (token in `.env`), TikTok Pixel ID; test events on a test order
    (do not create real orders via `POST /orders` for testing without approval).

### Phase 5 — verify and document
26. Re-run `live-settings.py`, screenshots (mobile home + one product), mark files `synced`, add change-log entries, commit per area.

---

## 4. Points that must not be copied as-is
- **Ratings «4.9 ★ — 120+» and review screenshots:** show only real reviews (`reviews/reviews.yaml` rule). Fake
  ratings break Meta/TikTok ad policies and Egyptian consumer-protection law. Start with no stars and collect reviews.
- **Struck-through prices:** the "before" price must be a real price the product was sold at.
- **Claims in the trust bar:** «قطن 100%», «ضد الوبر», «استبدال واسترجاع مجاني 14 يوم», «توصيل 2–4 أيام» must be
  true (fabric is still `_open` on every product; the return policy is not written yet).
- **"Reduces returns by 40%"** is a marketing estimate, not something to put on the store.

## 5. Decisions needed from you
1. Announcement text: blueprint wording, or keep the current two lines?
2. Rename «أطقم ميلتون كاملة» to «سوتس ميلتون كاملة»? (Renaming the slug breaks old links; the name alone is safe.)
3. Embedded form route: theme setting / landing page / switch theme (I will check what `sharp` supports first).
4. Real "before" prices for each product, or no strike-through for now?
5. Quantity tiers: is "25%" off the 3rd piece or the whole order? Free shipping on 2+ pieces or only 3?
6. Cross-sell/up-sell price: tie it to the suit price (1,299 / 1,249) instead of «وفّر 150»?
7. Do you produce 3XL? Want English names on products?
8. Fabric facts (100% cotton? brushed/anti-pilling?), size chart height ranges, model height/weight/size.
9. Shipping price per governorate, delivery time, return policy text.
10. Pixel IDs (Meta, TikTok), CAPI token, and which WhatsApp service to use.
11. Budget for paid apps (offers/bundles, upsell) if they are add-ons.
