# RED Line: implementation specs (blueprint alignment)

Version 1.2, 2026-12-10: Phase D added (WI-20 to WI-22: phone, mobile menu colour, free-shipping threshold). Version 1.1, 2026-12-09 (owner inputs: sizes accepted, policies/templates approved, fabric photo and pixels left as open points). Built from:
- `docs/reference/2026-11-30_store-blueprint-developer-checklist.pdf` (the blueprint),
- `docs/blueprint-plan.md` (differences between the blueprint and the live store),
- `docs/spec-decisions.md` (decisions D1 to D36, agreed point by point with the owner).

This document says **exactly what will be built, where, with which values, and how each item is checked**.
Every change still follows `AGENTS.md`: write the local `store/` file first → show the diff → owner approves that
specific change → apply (API or dashboard checklist) → verify on the live store → mark `synced` → change-log entry → commit.

---

## 0. Scope

### In scope (19 work items)
| WI | Work item | Decisions | Sync | Phase |
|---|---|---|---|---|
| WI-01 | Button colors and brand accent | D1 | Dashboard | A |
| WI-02 | Announcement bar text | D2, D30 | Dashboard | A |
| WI-03 | Header: add «الرئيسية» | D3, D4 | Dashboard | A |
| WI-04 | Footer: hide payment icons | D8 | Dashboard | A |
| WI-05 | Temporary hero slider (2 slides) | D5, D6 | Dashboard + local images | A |
| WI-06 | Trust bar: texts and icons, 2x2 layout | D7, D28, D33, D34 | Dashboard (+ CSS) | A |
| WI-07 | Suits category thumbnail with «الأكثر توفيرًا» badge | D9 | Local image + dashboard upload | B |
| WI-08 | Homepage sections: suits, collection, fabric | D10, D11, D12 | Dashboard | B |
| WI-09 | Order form on the product page | D13 | Investigation → dashboard | B |
| WI-10 | Custom storefront script/style (sticky button, size popup, stock badge) | D14, D15, D19 | Dashboard (upload + header code) | B |
| WI-11 | Product updates: 3XL, size tables with height, English subtitle, buy-button text | D14, D15, D16, D20, D35, D36 | API (full-object PATCH) | C |
| WI-12 | Checkout fields | D25, D29 | Dashboard | A |
| WI-13 | Payment methods: COD only | D26 | Dashboard | A |
| WI-14 | Shipping: free everywhere, recorded | D27, D30 | Local record (API only if prices change) | A |
| WI-15 | Store policies: exchange/return, shipping, COD | D28, D34 | Dashboard | A |
| WI-16 | WhatsApp confirmation templates (manual) | D31 | Local doc only | A |
| WI-17 | Reviews: collect real reviews | D17 | Process + dashboard | ongoing |
| WI-18 | Tracking: Meta Pixel + CAPI, TikTok Pixel | D32 | Dashboard (+ `.env`) | C |
| WI-19 | Fabric wording and descriptions | D33 | API (with WI-11) | C |

### Out of scope / deferred (do not build now)
| Item | Decision | Revisit when |
|---|---|---|
| Quantity offers 1/2/3 pieces, «كمّل الطقم» cross-sell, upgrade-to-suit upsell, post-purchase offer | D21–D24 skipped | Owner reopens offers; price notes kept in `spec-decisions.md` |
| Offer line in the announcement bar | D2 + D21 | Offers go live |
| Strike-through prices | D18 | A real, time-limited sale is planned |
| Stock tracking per variant | D19 | Stock gets tight / owner asks |
| Star ratings not backed by real reviews | D17 | Never |
| Shipping prices per zone | D27 | Free-shipping period ends |
| Advertising free shipping | D30 | Owner decides |
| Automatic WhatsApp sending | D31 | Order volume justifies a paid service |
| Online payment gateway | D26 | Owner decides |
| Real hero photoshoot, back/close-up/fit gallery photos, review screenshots | D5, D12, D36 | Assets arrive (then WI-05/WI-08/WI-11 get an update) |
| «الأكثر مبيعًا» best-sellers source | D11 | Real sales history exists |
| Renaming the suits category | D4 | Never (kept «أطقم ميلتون كاملة») |

### Owner inputs (status 2026-12-09)
| # | Input | Status | Affects |
|---|---|---|---|
| I-1 | Size data (heights, 3XL) in §WI-11 | **Accepted** as generated (D37) | WI-11, WI-10 popup |
| I-2 | Fabric composition % | **Open point** (optional; wording works without it) | WI-19 optional line |
| I-3 | Inside-fabric close-up photo | Closed 2026-12-14: fabric banner live (WI-29) | WI-08 section 6 |
| I-4 | Meta Pixel ID, Meta CAPI token, TikTok Pixel ID | **Open point** (D39): `pixels.yaml _open` | WI-18 |
| I-5 | Policy texts §WI-15, WhatsApp templates §WI-16 | **Approved** (D40); written to `store-info.yaml` and `operations/whatsapp-templates.md` | WI-15, WI-16 |
| I-6 | Model height/weight/size for the fit line | **Open point** (with the next shoot) | gallery update (deferred) |

List all open points any time: `grep -rn "^_open:" store`.

---

## 1. Global rules for this project

1. **Truthful claims only.** No invented ratings, no fake "before" prices, no "100% قطن", delivery and return
   promises must match §WI-15. Applies to every text below.
2. **3 brand colors:** white `#FFFFFF`, charcoal `#111111`, red `#DC2626`. Exception: the green stock badge (`#15803D`),
   a functional status color.
3. **Mobile first:** every item is checked at 390 px width first (`scripts/rendered-fonts.sh`), then desktop.
4. **Custom code is fail-safe:** if a selector is missing, the script does nothing (no errors, no broken page).
5. **Rate limit:** max 40 EasyOrders API calls/minute; never call `POST /orders` for tests unless the owner approves
   a test order, and cancel it right after.

---

## 2. Work items

### WI-01: Button colors and brand accent (D1)
**Now:** buy and add-to-cart buttons use the theme default (black). `brand.yaml colors.accent` empty. Store Settings
Header Color `#000000`.

**Target:**
| File | Key | Value |
|---|---|---|
| `store/theme/theme.yaml` `palette` | `buy_btn_bg` / `buy_btn_text` / `buy_btn_border` | `#DC2626` / `#FFFFFF` / `#DC2626` |
| same | `crt_btn_bg` / `crt_btn_text` / `crt_btn_border` | `#DC2626` / `#FFFFFF` / `#DC2626` |
| `store/brand/brand.yaml` `colors` | `accent` | `#DC2626` |
| ~~same~~ | ~~`header`~~ | ~~`#111111`~~ dropped 2026-12-10: Store Settings has no Header Color field for custom themes; theme `hd_bg` is already `#111111` |

**Apply:** dashboard `#/home-builder` → Theme settings → palette (6 fields).
**Accept:** `live-settings.py` shows the 6 palette values; product-page screenshot shows
red buttons with white text; the quantity box and the «إتمام الطلب» link are still readable.

### WI-02: Announcement bar (D2, D30)
**Now:** marquee, 2 lines promising an extra discount + free shipping on suits (no such offer exists).
**Target** (`theme.yaml announcement_bar`, `type: marquee`, `is_use_config: true`), each line ≤ 80 chars:
```yaml
text:
  - "✅ المعاينة قبل الاستلام متاحة — اطلب بثقة"
  - "💵 الدفع عند الاستلام"
  - "🔄 استبدال مجاني خلال 14 يوم"
```
No free-shipping and no discount wording (D30, D21).
**Accept:** live `announcement_bar.text` equals the 3 lines; bar stays visible at the top while scrolling on mobile
(check with a scrolled screenshot). If the theme does not keep it sticky, record that as a finding; do not add code
for it unless the owner asks.

### WI-03: Header links (D3, D4)
**Target** (`theme.yaml header.links`), in this order:
```yaml
links:
  - { type: link, label: "الرئيسية", url: "/" }
  - { type: category, ref: melton-tracksuits }   # أطقم ميلتون كاملة
  - { type: category, ref: melton-hoodies }      # هوديز ميلتون
  - { type: category, ref: melton-sweatpants }   # سويت بانتس ميلتون
```
**Apply:** Home Builder → Theme settings → Header → add link.
**Fallback** if the header accepts only categories/pages: report it to the owner and leave 3 links (the logo already links home).
**Accept:** 4 links in the desktop nav and the mobile menu, in this order; «الرئيسية» opens `/`.
**Result (2026-12-10): fallback applied.** The header link picker offers only Category and Page (no custom URL), so
«الرئيسية» cannot be added. The header keeps the 3 category links; the logo links home. Owner to be told in the next progress report.

### WI-04: Footer payment icons (D8)
**Target:** `theme.yaml theme_data.show_payment_icons: false`; `footer.payment_img: ""`.
**Accept:** footer has no Visa/Mastercard/Meeza/Vodafone Cash logos on home and product pages.

### WI-05: Temporary hero slider (D5, D6)
**Now:** EasyOrders demo slider ("UP TO 60% OFF FOR ALL TRAVEL BAGGAGE"), 3 slides.
**Target:** the demo slides are removed and replaced by 2 slides, built from existing product photos with ImageMagick.

| | Slide 1 (primary) | Slide 2 (secondary) |
|---|---|---|
| Photos | 3 full-body suit looks (same sources as the suits thumbnail) | hoodie + sweatpants looks |
| Headline | `Redline Winter Drop` (line 1, Latin) + «خامة ميلتون تقيلة تعيش معاك» | «هوديز وسويت بانتس ميلتون» |
| Sub-headline | «قَصّة مظبوطة، خامة ميلتون مبطنة ضد الوبر، وتقفيل يليق بيك» | «ألوان كتير ومقاسات لحد 3XL» (only once WI-11 is live; before that «ألوان كتير تناسب كل ذوق») |
| Drawn button | red `#DC2626` pill, white text «تسوّق الأطقم الكاملة» | charcoal pill, white text «تصفّح الهوديز والسويت بانتس» |
| Link | `/collections/melton-tracksuits` | `/collections/melton-hoodies` |
| Alt text | «أطقم ميلتون رجالي من RED Line» | «هوديز وسويت بانتس ميلتون رجالي» |

Note: the blueprint sub-headline says «خامة قطن ميلتون»; «قطن» is removed per D33.

**Files:** `store/home/media/slider/hero-suits-desktop.webp` (1920x700), `hero-suits-mobile.webp` (800x1000),
`hero-separates-desktop.webp`, `hero-separates-mobile.webp`, each with a `*-master.png`; ≤ 500 KB each.
Text never covers faces. Font Cairo (bold for headline). Text sits on a dark gradient for contrast.
Built by a new script `scripts/hero-slides.sh` (same style as `category-thumbs.sh`).

`store/home/home-builder.yaml` section:
```yaml
- type: slider
  slides:
    - { image: media/slider/hero-suits-desktop.webp, mobile_image: media/slider/hero-suits-mobile.webp,
        alt: "أطقم ميلتون رجالي من RED Line", link: "/collections/melton-tracksuits", remote_url: "", mobile_remote_url: "" }
    - { image: media/slider/hero-separates-desktop.webp, mobile_image: media/slider/hero-separates-mobile.webp,
        alt: "هوديز وسويت بانتس ميلتون رجالي", link: "/collections/melton-hoodies", remote_url: "", mobile_remote_url: "" }
```
**Also check:** the header turns orange over the demo banner (`header_hero_white_chrome`). With the new hero it must
be charcoal or transparent-on-dark; if it picks up a color from the image, report it and propose a setting change.
**Accept:** no demo slide remains; both slides show on mobile (mobile image) and desktop; links open the right
categories; uploaded images are byte-identical to the local exports.

### WI-06: Trust bar (D7, D28, D33, D34)
**Now:** 4 items with grey placeholder icons, stacked vertically, wrong spelling, and claims that are not accurate.
**Target texts** (title / line):
| # | Icon (SVG → PNG 96x96, red stroke on transparent) | Title | Line |
|---|---|---|---|
| 1 | fabric / layers | الخامة | خامة ميلتون تقيلة مبطنة ضد الوبر |
| 2 | eye / box | المعاينة | عاين الأوردر قبل ما تدفع |
| 3 | arrows exchange | الاستبدال | استبدال مجاني خلال 14 يوم |
| 4 | truck | التوصيل | توصيل سريع لكل مصر |

Icons: `store/home/media/trust/trust-fabric.png`, `trust-inspect.png`, `trust-exchange.png`, `trust-delivery.png`
(+ `.svg` masters), one line weight, red `#DC2626`.

**Layout:** 2x2 grid on mobile, 4 in a row on desktop, directly under the hero. First check the section's own
settings; if it has no layout option, add CSS to `redline-custom.css` (WI-10), scoped to that section's class only.
**Local file:** add the section to `home-builder.yaml` as `type: features` with the 4 items (record the real section
type name found in the dashboard).
**Accept:** spelling exactly as above; icons visible; 2x2 at 390 px, 1x4 at ≥ 1024 px; no "100%" or "قطن" anywhere on the homepage.

### WI-07: Suits category thumbnail badge (D9)
**Target:** rebuild `store/catalog/categories/images/melton-tracksuits.webp` (600x600, master 1200) with a red ribbon
«الأكثر توفيرًا» (Cairo Bold, white on `#DC2626`, top-right corner, ~12% of height). Add an optional `badge` argument to
`scripts/category-thumbs.sh` so the badge is reproducible. The two other thumbnails do not change.
**Apply:** upload in `#/categories` (suits) → record `remote_url` → verify byte-identical on `GET /categories/:id`
(not the list endpoint, which caches) and on the live category page.
**Truth check:** the claim holds: suit 1,299 vs 1,639 separately, 1,249 vs 1,580.

### WI-08: Homepage sections 3 to 6 (D10, D11, D12)
Final homepage order (`home-builder.yaml sections`):
| # | Section | Type | Settings |
|---|---|---|---|
| 1 | Hero | slider | WI-05 |
| 2 | Trust bar | features | WI-06 |
| 3 | Shop by category | categories | title «تسوّق حسب القسم»; order: melton-tracksuits, melton-hoodies, melton-sweatpants |
| 4a | Suits saving banner | banner | image `media/banners/suits-saving-{desktop,mobile}.webp`, text «الطقم الكامل أوفر — وفّر لحد 340 ج.م عن شراء القطع منفصلة», link `/collections/melton-tracksuits` |
| 4b | Suits list | product_list | title «الأطقم الكاملة»; source `category:melton-tracksuits` |
| 5 | Collection | product_list (2 columns on mobile) | title «تشكيلة الشتاء»; source `newest`; all 5 products |
| 6 | Fabric (live 2026-12-14, WI-29) | banner | image from I-3, text «خامة ميلتون تقيلة مبطنة من جوه — دافية ومش بتوبّر», link `/collections/melton-hoodies` |

Rules:
- 4a saving math must stay true: hoodie suit 849 + 790 = 1,639 → 1,299 (وفّر 340); sweatshirt suit 790 + 790 = 1,580 → 1,249 (وفّر 331). If any price changes, update the banner.
- Each suit description gets a first line: «لو اشتريت القطعتين منفصلين: 1,639 ج.م — في الطقم: 1,299 ج.م (وفّر 340 ج.م)» (sweatshirt suit: 1,580 / 1,249 / 331). Done in WI-11.
- Section 5: rename to «الأكثر مبيعًا» with source `bestsellers` only after real sales (deferred).
- Section 6 (fabric banner) is live since 2026-12-14 (WI-29). Customer review screenshots are added later as a
  second banner/slider, with names and numbers blurred and the customer's permission.
- Theme labels to align: `list_products_header_title` / `_subtitle` currently «وصل حديثًا» / «الأكثر مبيعًا»; the
  subtitle must not say «الأكثر مبيعًا» while there are no sales. Change it to «تشكيلة الشتاء» (or empty) in `theme.yaml`.
**Accept:** sections in this exact order on mobile and desktop; color dots show under product cards; no text claims a best seller.

### WI-09: Order form on the product page (D13)
**Goal:** a visitor on a product page fills name / phone / governorate / address and confirms **on the same page**,
without opening `/checkout`.

**Step 1: investigate the `sharp` theme (read-only).**
- Look through all `sharp` theme settings in the dashboard (Home Builder → Theme settings) and `theme_data` for an inline-checkout / "buy now form" option.
- Check the theme docs (`https://developers-docs.easyorders.ai/themes/`) for product templates and checkout-form components.
- Check the product page DOM (headless Chromium) for a hidden form.
- Output: a short finding in `docs/easyorders-guide.md` (yes/no + how).

**Step 2a (theme supports it):** enable it; record the setting in `theme.yaml`.

**Step 2b (fallback: EasyOrders product landing page):**
- Enable the landing page per product (`#/products/create/2`, `show_landing_page: true` in each `product.yaml`), using the template with the built-in COD form.
- Content per landing page: the product photos, name, price, swatches/sizes, the size table, the trust lines (WI-06 texts), the form.
- Ads point to the landing-page URL; record each URL in `product.yaml` (`landing_page_url`).
- The normal product page stays as it is (cart flow) for store browsing.

**Accept:** on a 390 px phone, from the ad URL: choose color + size → fill 4 fields → confirm → thank-you page, with no
`/checkout` page in between. Tested with **one** owner-approved test order, cancelled right after (status `canceled`, note «test»).
**Decision point:** if neither 2a nor 2b works without rebuilding the theme, stop and report to the owner (theme switch was not approved).

### WI-10: Custom storefront script and style (D14, D15, D19)
One script and one stylesheet, kept locally and uploaded through `#/upload-assets`, loaded from Header Code:
- `store/theme/custom-assets/js/redline-custom.js`
- `store/theme/custom-assets/css/redline-custom.css`
- `store/theme/header-code.html`: `<link rel="stylesheet" href="<css remote_url>">` + `<script defer src="<js remote_url>"></script>`
- `assets.yaml` records both files and their `remote_url`.

General rules: vanilla JS, no libraries, < 10 KB each; runs only on `/products/*` (and the landing page if WI-09 → 2b);
waits for the product DOM (MutationObserver, 5 s limit); every feature checks its selectors and quits silently if missing;
RTL; Cairo; z-index below the theme's modals and cart drawer.

**F1: sticky order button (D14)**
| Item | Spec |
|---|---|
| Shown | screens ≤ 768 px, product pages only |
| Look | full-width bar fixed to the bottom, `#DC2626` background, white Cairo Bold 16 px, height 56 px, `padding-bottom: env(safe-area-inset-bottom)` |
| Text | «اطلب الآن — الدفع عند الاستلام» |
| Tap | smooth-scrolls to the order form (WI-09) or, if none, to the size buttons / buy button |
| Hides | when the form or buy button is on screen (IntersectionObserver), and while the cart drawer or a popup is open |
| Must not | cover the buy button, the form's confirm button, or the cart drawer |

Also set `buy_now_text: «اطلب الآن — الدفع عند الاستلام»` on all 5 products (WI-11) so the bar and the real button say the same.

**F2: size chart popup (D15)**
| Item | Spec |
|---|---|
| Trigger | link-style button «📏 جدول المقاسات بالوزن والطول» placed right under the size buttons |
| Content | a copy of the size table that is already in the product description (single source of truth: no sizes hard-coded in JS) |
| Popup | centered sheet on mobile (bottom sheet), max-width 560 px on desktop; title «اختار مقاسك»; close «✕» button, tap outside and Esc close it; body scroll locked while open |
| Note line | «لو وزنك بين مقاسين، اختار المقاس الأكبر لو بتحب اللبس الواسع.» |
| Fallback | if no table is found in the description, the button is not shown |

**F3: stock badge (D19)**
| Item | Spec |
|---|---|
| Text | «✅ متوفر في المخزن — جاهز للشحن» |
| Place | under the price |
| Look | text `#15803D`, background `#F0FDF4`, 13 px, rounded 4 px |
| Rule | hidden when the selected variant shows the theme's out-of-stock state (so manual hiding of a variant stays truthful) |

**Accept:** screenshots at 390 px: bar visible at the top of the page, hidden when the buy button is in view; popup opens
and closes 3 ways; badge visible. Desktop: no sticky bar, popup and badge work. Pages other than products are unchanged.
`rendered-fonts.sh` still shows only Cairo. No console errors.

### WI-11: Product updates via API (D14, D15, D16, D20, D35, D36, D10, D33)
One full-object `PATCH /products/:id` per product (5 calls), body = all current fields + changes, existing variant ids
and variation-prop order kept. Shown to the owner per product before sending.

**Changes per product:**
1. **3XL** appended as the **last** size option (M, L, XL, 2XL, 3XL), one new variant per color, same price as the other sizes, no stock tracking.

   | Product | Colors | Variants before → after |
   |---|---|---|
   | melton-oversized-hoodie | 8 | 32 → 40 |
   | melton-crewneck-sweatshirt | 5 | 20 → 25 |
   | melton-wide-leg-sweatpants | 6 | 24 → 30 |
   | melton-oversized-hoodie-tracksuit | 6 | 24 → 30 |
   | melton-crewneck-sweatshirt-tracksuit | 4 | 16 → 20 |

2. **English subtitle** as the first line of the description: `<p><strong>EN name</strong></p>`.

   | Slug | English name |
   |---|---|
   | melton-oversized-hoodie | Melton Oversized Hoodie |
   | melton-crewneck-sweatshirt | Melton Oversized Crewneck Sweatshirt |
   | melton-wide-leg-sweatpants | Melton Wide-Leg Sweatpants |
   | melton-oversized-hoodie-tracksuit | Melton Oversized Hoodie & Wide-Leg Pants Set |
   | melton-crewneck-sweatshirt-tracksuit | Melton Crewneck Sweatshirt & Wide-Leg Pants Set |

3. **Suits only:** the saving line from WI-08 under the English subtitle.
4. **Fabric line (D33)** in the features list: «خامة ميلتون تقيلة، مبطنة من جوه، ضد الوبر» (+ «التركيب: …%» if I-2 arrives). Remove any "100% قطن" text if present.
5. **Size table** with a height column and a 3XL row, in the bold-first-row format (no `<thead>`), so the dashboard editor keeps it.
   Features bullet «المقاسات: M، L، XL، 2XL» becomes «المقاسات: M، L، XL، 2XL، 3XL».
6. `buy_now_text`: «اطلب الآن — الدفع عند الاستلام».

**Size data (D35, accepted by the owner 2026-12-09, D37).** Existing values are unchanged; new values are marked *.

| المقاس | الوزن المناسب | الطول المناسب* | عرض الهودي/السويت شيرت | طول الهودي/السويت شيرت | عرض وسط البنطلون | طول البنطلون |
|---|---|---|---|---|---|---|
| M | 60–75 كجم | 165–172 سم* | 58 سم | 68 سم | 58 سم | 102 سم |
| L | 75–90 كجم | 170–178 سم* | 60 سم | 70 سم | 60 سم | 104 سم |
| XL | 90–105 كجم | 175–183 سم* | 62 سم | 72 سم | 62 سم | 106 سم |
| 2XL | 105–120 كجم | 178–188 سم* | 64 سم | 74 سم | 64 سم | 108 سم |
| 3XL* | 120–135 كجم* | 180–192 سم* | 66 سم* | 76 سم* | 66 سم* | 110 سم* |

(3XL garment sizes follow the existing +2 cm step; real measurements override them.) Each product's table uses only
its own columns (hoodie: top columns; pants: pants columns; suits: all).

**Local files:** `product.yaml` (variations, variants, `buy_now_text`, close `_open: size_guide_text`, `fabric`),
`description.html`. `_sync.status: changed` → `synced` after verification.
**Accept (per product):** `GET /products/:id` shows 5 sizes in order M→3XL on the page; old variant ids unchanged;
prices unchanged; photos unchanged; table header row bold and not merged; popup (WI-10 F2) shows the new table.
**Order:** size data is confirmed, so WI-11 is unblocked; WI-10 F2 can be built before and picks up the new table automatically.

### WI-12: Checkout fields (D25, D29)
**Target** (`store/settings/checkout-fields.yaml`, close `_open`):
| Order | Field | Source | Label | Helper text | Required |
|---|---|---|---|---|---|
| 1 | Full name | built-in | الاسم بالكامل | — | yes |
| 2 | Mobile | built-in | رقم الموبايل | 11 رقم يبدأ بـ 01 | yes |
| 3 | Governorate | built-in | المحافظة | — | yes |
| 4 | Address | built-in | العنوان بالتفصيل | المنطقة + اسم الشارع + رقم العمارة | yes |
| 5 | Google Maps location | EO extra "Detailed Address", relabeled | رابط اللوكيشن على جوجل ماب (اختياري) | من جوجل ماب: اضغط على مكانك ← مشاركة ← نسخ الرابط | no |
| 6 | Alternative phone | EO extra | رقم موبايل تاني (اختياري) | لو مش عارفين نوصلك على الرقم الأول | no |
| 7 | Notes | EO extra | ملاحظات (اختياري) | مثلًا: أقرب علامة مميزة أو ميعاد مناسب للتوصيل | no |
Email: **off**. No postcode.

**Phone validation:** first test whether EasyOrders rejects invalid numbers. If it does not, add to `redline-custom.js`
(checkout and inline form): normalize Arabic digits (٠–٩ → 0–9), strip spaces, require `^01[0125][0-9]{8}$`, show
«رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015» under the field and block submit until it's fixed.
**Accept:** form shows exactly these 7 fields in this order (fields 5 to 7 optional); an order with a 10-digit number is
blocked; the location link and alt phone appear on the order in the dashboard (check the approved test order from WI-09).

### WI-13: Payment methods (D26)
**Target:** `payment-methods.yaml`: `cod: true`, every other method `false`; close `_open`.
**Store-info COD policy** (`cod_policy.enabled: true`, text in WI-15).
**Accept:** checkout shows only الدفع عند الاستلام.

### WI-14: Shipping (D27, D30)
**Target:** keep free shipping everywhere. `shipping.yaml`: `country: "EG"`, `is_active: true`, note
`# temporarily free for all governorates (owner decision 2026-12-09)`; `governorates: []` and Store Settings
`default_shipping_price: 0` (already live). **No API call needed.**
Checkout must show «مجاني» or 0 for shipping (verify on the test order). Not advertised anywhere else (D30).
When the free period ends: fill zone prices → `PATCH /shipping` (separate approval).

### WI-15: Store policies (D28, D34): texts approved 2026-12-09 (D40)
Applied in `#/store-info` (`store-info.yaml`, closes `_open`), and as simple pages (`store/pages/`) linked in the footer
«روابط مهمة» column: `exchange-return-policy`, `shipping-policy`.

**Exchange and return policy (سياسة الاستبدال والاسترجاع)**
> - تقدر تعاين الأوردر قبل ما تدفع. لو مش عاجبك، ترفضه مع المندوب وتدفع مصاريف الشحن بس.
> - **الاستبدال مجاني** خلال 14 يوم من الاستلام (تغيير مقاس أو لون)، بشرط إن القطعة تكون بحالتها الأصلية: مش ملبوسة، مش مغسولة، وبالتيكت.
> - **الاسترجاع متاح** خلال 14 يوم من الاستلام بنفس الشروط، ومصاريف الشحن على العميل. بنرجّع المبلغ خلال 7 أيام عمل من وصول القطعة لينا.
> - لو وصلك منتج فيه عيب صناعة أو غلط في الأوردر، الاستبدال أو الاسترجاع على حسابنا بالكامل.
> - للاستبدال أو الاسترجاع: كلمنا على واتساب 01129236728.

**Shipping policy (سياسة الشحن)**
> - بنشحن لكل محافظات مصر.
> - مدة التوصيل: من 2 إلى 4 أيام عمل للقاهرة والجيزة، ومن 5 إلى 7 أيام عمل لباقي المحافظات.
> - مصاريف الشحن بتظهر في صفحة الطلب قبل التأكيد.
> - فريقنا بيتواصل معاك على واتساب أو تليفون لتأكيد الأوردر قبل الشحن.

(The shipping policy deliberately does not say "free" (D30), so it stays true when prices return.)

**COD policy (الدفع عند الاستلام)**: title «الدفع عند الاستلام», content: «ادفع كاش للمندوب لما الأوردر يوصلك، بعد ما تعاينه.»

**Company address:** still open (owner to provide or leave empty).
**Accept:** texts live in Store Info; footer links open both pages; trust bar (WI-06) and policies say the same thing.

### WI-16: WhatsApp confirmation templates (D31)
Local file `store/operations/whatsapp-templates.md` (new), used by the team from WhatsApp Business. `integrations.yaml`:
`whatsapp_confirmation: { mode: manual, templates: operations/whatsapp-templates.md }`.

1. **New order confirmation (send within 1 hour of the order):**
   > أهلًا {الاسم} 👋 معاك RED Line.
   > وصلنا طلبك رقم #{رقم الأوردر}:
   > {المنتج} — اللون {اللون} — المقاس {المقاس} × {الكمية}
   > الإجمالي: {الإجمالي} ج.م (الدفع عند الاستلام)
   > العنوان: {العنوان}، {المحافظة}
   > ممكن تأكد لنا إن البيانات صح بكلمة «تمام»؟ ولو حابب تغيّر المقاس أو اللون قول لنا دلوقتي قبل الشحن.
2. **Shipped:**
   > طلبك #{رقم الأوردر} اتشحن 🚚 المندوب هيكلمك خلال {المدة}. تقدر تعاين الأوردر قبل ما تدفع.
3. **No reply after 24 h (one reminder only):**
   > أهلًا {الاسم}، محتاجين بس تأكيدك علشان نشحن طلبك #{رقم الأوردر}. رد بكلمة «تمام» أو كلمنا لو في أي تعديل.
4. **Review request, 2 days after delivery (feeds WI-17):**
   > نتمنى الطقم يكون عجبك 🙏 ممكن تبعت لنا رأيك في الخامة والمقاس في سطرين؟ ولو تحب صورة وانت لابسه. رأيك بيساعد غيرك يختار صح.

Team rule: update the order status in the dashboard after each step (`confirmed`, `in_delivery`, ...).

### WI-17: Reviews (D17)
- Source: real customers only (template 4 above). Written consent to publish; first name + first letter of the last name only.
- Entry: `store/reviews/reviews.yaml` first (product slug, name, rating, comment, image), then `#/reviews`, published.
- Stars appear only from these reviews; no numbers are typed into the theme.
- Theme label: keep «لا توجد تقييمات بعد.» until the first review.
- Screenshots for the homepage (WI-08, later): blur phone numbers and profile pictures.

### WI-18: Tracking (D32)
**Status: open point** (I-4, D39). Nothing is applied until the IDs and token arrive; `pixels.yaml` carries `_open`.
**Inputs:** I-4.
| File | Key | Value |
|---|---|---|
| `store/marketing/pixels/pixels.yaml` | `facebook_pixel_ids` | [Meta Pixel ID] |
| same | `meta_conversion_api` | `{ enabled: true, token_env_var: "META_CAPI_TOKEN" }` |
| same | `tiktok_pixel_ids` | [TikTok Pixel ID] |
| same | `tiktok_conversion_api` | `{ enabled: false, token_env_var: "TIKTOK_EVENTS_TOKEN" }` (optional later) |
| `.env` / `.env.example` | `META_CAPI_TOKEN` | secret, never printed or committed |

**Apply:** `#/plugins` → Pixel Settings (Meta, TikTok) → Conversion API app (Meta) with the token typed by the owner or
pasted from `.env`.
**Events to verify:** PageView, ViewContent, AddToCart, InitiateCheckout, Purchase (with value and EGP currency).
**Accept:** Meta Events Manager → Test events and TikTok Pixel Helper show the 5 events on the WI-09 test order;
Purchase arrives from both browser and server for Meta (deduplicated).
Live `fb_pixel` / `tiktok_pixel` in `live-settings.py --raw` are not empty.

### WI-19: Fabric wording (D33)
Everywhere on the store: «خامة ميلتون تقيلة مبطنة ضد الوبر». Never «قطن 100%». Places: trust bar (WI-06), hero
sub-headline (WI-05), fabric banner (WI-08), product descriptions (WI-11), category intro texts (check the 3 live
intros for «قطن» and fix via dashboard if found). `product.yaml fabric` filled with the same wording (+ % when known).

---

## 3. Execution plan

### Phase A: quick fixes, no new assets (1 session)
| Step | Item | Sync |
|---|---|---|
| A1 | WI-05 hero slides (build images, upload, replace demo) | dashboard |
| A2 | WI-06 trust bar texts + icons (+ CSS if needed, after WI-10 assets exist) | dashboard |
| A3 | WI-01 colors | dashboard |
| A4 | WI-02 announcement | dashboard |
| A5 | WI-03 header link | dashboard |
| A6 | WI-04 footer icons, WI-08 label fix (`list_products_header_subtitle`) | dashboard |
| A7 | WI-12 checkout fields, WI-13 COD only, WI-14 shipping record | dashboard / local |
| A8 | WI-15 policies + pages (approved), WI-16 templates (approved) | dashboard / local |
| A9 | Verify: `live-settings.py`, mobile + desktop screenshots, commit `store: blueprint phase A` | — |

### Phase B: homepage and product page (1–2 sessions)
| Step | Item |
|---|---|
| B1 | WI-09 step 1 investigation → report → 2a or 2b |
| B2 | WI-10 custom JS/CSS (F1 sticky, F2 popup, F3 badge, phone check if needed, trust-bar CSS) |
| B3 | WI-07 suits thumbnail badge |
| B4 | WI-08 homepage sections 3–5 (6 is an open point, I-3) |
| B5 | One approved test order (WI-09/WI-12/WI-14 checks), cancelled after |
| B6 | Verify + commit `store: blueprint phase B` |

### Phase C: catalog and tracking (WI-11 unblocked; WI-18 waits for open point I-4)
| Step | Item |
|---|---|
| C1 | WI-11 + WI-19: 5 product PATCHes (one approval each) |
| C2 | WI-18 pixels + CAPI, event test (**open point**, when I-4 arrives) |
| C3 | WI-17 review process starts with the first deliveries |
| C4 | Final audit (local vs live), update `AGENTS.md` change log, commit `store: blueprint phase C` |

### Final acceptance (whole project)
- [ ] No demo content anywhere on the store.
- [ ] Every claim (fabric, inspection, exchange, delivery, savings) matches §WI-15 and real prices.
- [ ] Mobile product page: red buy button, sticky order bar, size popup, stock badge, sizes M–3XL (hoodie) or M–2XL (the other 4, phase E).
- [ ] Order possible on the product page or landing page without `/checkout` (or a documented reason why not).
- [ ] Checkout: 4 required + 3 optional fields, COD only, shipping free.
- [ ] Homepage order: hero → trust → categories → suits saving + suits → collection (fabric section live since 2026-12-14, WI-29).
- [ ] Meta + TikTok events fire on a test order (open point I-4; not required to close phases A–C).
- [ ] Only Cairo font loads; mobile home and product pages load in under ~2 s on a throttled 4G test (record the measured time).
- [ ] All touched `store/` files `synced`, `_open` lists updated, change log and commits done.

---

## Phase D: owner updates (2026-12-10)

Three owner requests, analysed and checked read-only against the live store on 2026-12-10 (headless Chromium at
390 and 1440 px with every non-GET request blocked, both domains, theme stylesheet read, API `GET` only).
Owner answers received the same day (D41–D43 in `spec-decisions.md` Round 11). Same rules as phases A–C: local file first →
diff → approval per change → apply → verify on both domains → `synced` → change log → commit.

| WI | Work item | Decision | Sync | Status |
|---|---|---|---|---|
| WI-20 | Store phone → `+201129236728` everywhere (has WhatsApp) | D41 | Dashboard | Done 2026-12-10 |
| WI-21 | Mobile menu shows no categories (header text colour) | D42 | Dashboard (+ CSS/JS) | Done 2026-12-10 |
| WI-22 | Shipping: flat 100 EGP, free for orders ≥ 1,500 EGP, announced in the bar | D43 | Investigation → dashboard | Done 2026-12-10 |

### WI-20: Store phone number (D41)
**New value:** `+201129236728` (011 prefix, 11 local digits: passes the WI-12 F4 pattern `^01[0125][0-9]{8}$`). The owner confirmed
the number has WhatsApp, so the policy line «كلمنا على واتساب» stays. Display format in texts: local `01129236728`
(no spaces, no `+`): the spaced `+20 11 29236728` form rendered backwards on the live product page (changed 2026-12-10, D3).

**Where the old number `+20 10 21593552` is used (grep + live check, 2026-12-10):**
| # | Place | Local file | Public? | Sync |
|---|---|---|---|---|
| 1 | Store Info → phone (invoices, notifications) | `settings/store-info.yaml` `phone` | No (`[not public]`) | Dashboard `#/store-info`; user confirms |
| 2 | Store Info → return policy, last line «للاستبدال أو الاسترجاع: كلمنا على واتساب …» (product-page accordion on all 5 products) | `settings/store-info.yaml` `return_policy.content` | Yes (rendered client-side) | Dashboard `#/store-info` |
| 3 | Page `exchange-return-policy`, last bullet | `pages/exchange-return-policy.html` | Yes (2 hits in page HTML) | Dashboard `#/simple-pages` |
| 4 | Approved text quoted in this spec §WI-15 | `docs/implementation-specs.md` | No | Local edit |

Not affected (checked): home and product page HTML (the footer «تواصل معنا» column, loaded client-side, shows the Store Info phone
and email, so it follows #1; corrected 2026-12-10),
theme settings, `operations/whatsapp-templates.md` (no number in it), announcement bar, Header Code.

**Footer WhatsApp icon (approved by the owner 2026-12-10):** theme footer social link
`{ type: whatsapp, url: "https://wa.me/201129236728" }` (`theme.yaml footer.social`; dashboard Home Builder → theme footer →
social). The theme footer is the only place it renders; `settings/social-links.yaml` keeps its other networks open and gets a
pointer note. Verified with `live-settings.py` (theme footer config) and rendered at 390 / 1440 px on both domains: icon visible
on the dark footer, link `https://wa.me/201129236728`, opens in a new tab if the theme allows. Tapping it on a phone opens a
WhatsApp chat with the new number (owner checks once).

**Accept:** `grep -rn 21593552 store docs` finds nothing outside history; the exchange page HTML on both domains contains
`29236728` and not `21593552`; the rendered return-policy accordion on a product page (390 px) shows the new number on both
domains; the user confirms the Store Info phone field (screenshot); the footer WhatsApp icon links `wa.me/201129236728`.

### WI-21: Mobile menu shows no categories (D42)
**Finding (reproduced on both domains, with and without our custom CSS/JS):** tapping ☰ **does** open the drawer
(`aside.ps-mobile-menu.ps-open`, slides in, 3 category links + Search inside), but the theme draws its text with
`color: var(--hd-text, #0f0f0f)` on `background: var(--hd-bg)`. Our palette has `hd_bg: #111111` and `hd_text` **empty**, so the
links are `#0F0F0F` on `#111111` (contrast ≈ 1:1, invisible) and the close icon is `#121212` on `#121212`.

**Same root cause, also broken today (measured):**
| Where | Now | After the fix |
|---|---|---|
| Mobile drawer: category links, close ×, Search row | `#0F0F0F` on `#111111` | white |
| Header ☰ / search / cart icons after scrolling (every page, mobile + desktop) | `#0F0F0F` on `#111111` | white |
| Desktop category links on product pages (top and scrolled) and on home after scrolling | `#0F0F0F` on `#111111` | white |
| Home header at the top (over the hero) | white (theme glyph override) | unchanged |

**Fix F1 (required, dashboard):** theme palette `hd_text: "#FFFFFF"` (`theme.yaml` palette; dashboard Themes → palette
"header text"). One value fixes every row above. Footer is not affected (`ft_text` defaults to white).
Also uses `--hd-text`: product-card image arrows (`.ps-card-media__arrow`) and the mobile account block; check them after.

**Fix F2 (custom JS):** the drawer row label «Search» is English and is not a theme label key (comes from the platform
bundle). `redline-custom.js`: replace the text of `.ps-mobile-link--iconrow span` «Search» → «بحث» (also «Language» → «اللغة»
if it ever shows), re-run when the drawer opens.

**Fix F3 (custom CSS):** the ☰ button hit area is only 14 × 20 px. `redline-custom.css`: give `.ps-menu-btn` a 44 × 44 px hit
area with padding + equal negative margin, so the icon does not move.

F2 + F3 ship as one re-upload of both custom files + Header Code update (same flow as WI-10). Not changed: the drawer slides in
from the left while the button is on the right (theme behaviour, cosmetic).

**Accept (both domains, 390 and 1440 px):** tap ☰ → drawer shows «أطقم ميلتون كاملة / هوديز ميلتون / سويت بانتس ميلتون /
بحث» in white, close × visible and closes the drawer; each link opens its category; header icons stay white after scrolling;
desktop nav visible on a product page; hero header and footer unchanged; custom files byte-identical; only Cairo loads.
New read-only `scripts/mobile-menu-check.sh` (the probe used for this analysis) re-runs these checks after any theme save.

### WI-22: Shipping 100 EGP, free from 1,500 EGP, announced (D43, replaces D27 and D30)
**Target (owner, 2026-12-10):**
- One **flat price of 100 EGP** for every governorate (zone prices may come later).
- Orders with a total **≥ 1,500 EGP ship free**.
- The rule is **announced in the announcement bar** (D30 «not advertised» no longer applies).

**Facts (2026-12-10):**
- Shipping is free everywhere today: Store Settings `default_shipping_price: 0` (live `shipping_cost` 0), `shipping.yaml
  governorates: []`.
- The Public API has **no** threshold: `PATCH /shipping` takes only `is_active` + `cities` ("name:cost,..."); `GET /shipping`
  does not exist (404), so zone prices cannot be read back. The other mechanisms are per product (`is_free_shipping`, all 5
  products `false`) and per order (`shipping_cost` on `POST /orders`); neither is a cart-total rule. No product reaches 1,500
  alone (highest 1,299), so per-product free shipping cannot express it.
- Orders come from the one-page form (skip cart, WI-09): one product per order with a quantity counter. In practice ≥ 1,500
  means 2+ pieces of the same product (2 hoodies 1,698, 2 sweatpants 1,580, 2 suits 2,498+).

**Where the flat price lives:** Store Settings → Shipping Price (`general.yaml default_shipping_price: 100`). It is one field and
is public (`live-settings.py` → `default_shipping_price`), so it can be verified. `shipping.yaml` stays without zone prices
(`governorates: []`) and gets `flat_price: 100` and `free_shipping_threshold: 1500` as a record. Fallback if the dashboard
ignores the default price while zones exist: `PATCH /shipping` with all 27 governorates at 100 (separate approval).

**Go-live gate (important):** the 100 EGP price and the announcement line go live **only together with a working threshold**.
Charging 100 on a 1,698 order while the bar promises free shipping would be a false claim. Until the threshold works, shipping
stays free (today's state).

**Step 1: investigation (read-only, owner in the dashboard, I guide):** look for a native rule in `#/shipping` (e.g. "free
shipping above"), the Store Settings shipping block, and the apps in `#/plugins` (Discount Coupons: free-shipping coupon with a
minimum; Offers/Bundles: free shipping from 2 pieces). Record the finding in `easyorders-guide.md` §4.

**Step 2, by result:**
- **2a, native rule exists (expected path):** set the threshold to 1,500 and Shipping Price to 100 in the same session; record
  both locally.
- **2b, native "2+ pieces" rule only:** propose to the owner as the equivalent (every 2-piece order of any product is ≥ 1,580),
  with the bar text changed to match the real rule; owner decides.
- **2c, nothing native:** stop and report. Options: keep free shipping until a solution exists (recommended), or manual removal
  by the team at confirmation (not recommended: the checkout would show 100 while the bar promises free). A storefront script
  must not fake it: the server total wins.

**Announcement bar (after step 2 is verified):** add a 4th marquee line, first in the list:
`"🚚 شحن مجاني للطلبات فوق 1,500 ج.م"` (`theme.yaml announcement_bar.text`, Home Builder → theme settings). The other 3 lines stay.
The trust bar, shipping policy and WhatsApp templates are not changed (the shipping policy already says «مصاريف الشحن بتظهر في
صفحة الطلب قبل التأكيد», which stays true).

**Accept:**
- `live-settings.py`: `default_shipping_price` 100 on both domains; the form shows 100 for 1 piece and «مجاني»/0 for 2 hoodies
  (read in headless Chromium, no submit).
- Two test orders placed by the owner on a phone (Turnstile blocks headless submits): 1 hoodie (849 + 100 = 949) and 2 hoodies
  (1,698, shipping 0). Read with `GET /orders/:id` (`shipping_cost`, `total_cost`), then cancelled via API with approval (private
  note «test»). Never retry `POST /orders`.
- The bar shows the new line first on both domains, mobile and desktop; the other 3 lines unchanged; only Cairo loads.

### Phase D steps (one approval per step)
All done and verified 2026-12-10. WI-22 used path 2a: an automatic free-shipping discount (`easyorders-guide.md` §4).

| Step | WI | Change | Where | Needs |
|---|---|---|---|---|
| D1 | WI-21 F1 | Palette `hd_text` → `#FFFFFF` (fixes the menu) | Dashboard Themes | Approval |
| D2 | WI-21 F2+F3 | «بحث» label + 44 px ☰ tap area; re-upload JS/CSS, Header Code; add `mobile-menu-check.sh` | Dashboard upload | Approval |
| D3 | WI-20 #1–2 | Store Info phone + return-policy line | Dashboard `#/store-info` | Approval; user confirms phone field |
| D4 | WI-20 #3–4 | `exchange-return-policy` page bullet; spec §WI-15 quote | Dashboard `#/simple-pages` + local | Approval |
| D5 | WI-20 footer | Footer WhatsApp icon `wa.me/201129236728` | Dashboard Home Builder (theme footer) | Approval |
| D6 | WI-22 step 1 | Find a native threshold rule | Dashboard (read-only) | Owner in the dashboard |
| D7 | WI-22 step 2 | Threshold 1,500 + Shipping Price 100 (same session) | Dashboard | Approval; D6 result 2a/2b |
| D8 | WI-22 bar | Announcement line «🚚 شحن مجاني للطلبات فوق 1,500 ج.م» | Dashboard Home Builder | Approval; D7 verified |
| D9 | WI-22 test | 2 test orders (949 / 1,698), read via API, cancel | Phone + API | Owner places; approval to cancel |
| D10 | all | Verify both domains, `synced`, change log, commit `store: phase D` | — | — |

## Phase E: size charts (2026-12-10)

Owner request 2026-12-10: replace the generated size data (D35/D37) with the owner's 3 charts (hoodie, crewneck sweatshirt,
wide-leg sweatpants), limit 3XL to the hoodie, add a size-chart image to every product, update every area that mentions the
size range, and remove the red badge from the suits thumbnail. Decisions D44–D49 in `spec-decisions.md` Round 12. Same rules
as phases A–D: local file first → diff → approval per change → apply → verify on both domains → `synced` → change log → commit.

| WI | Work item | Decision | Sync | Status |
|---|---|---|---|---|
| WI-23 | Size range + new size tables + size-chart images on all 5 products | D44, D45, D46, D47 | Dashboard upload + API (full-object PATCH) | Done 2026-12-10 |
| WI-24 | Size popup (WI-10 F2) shows every table of a product (suits have 2) | D47 | Dashboard upload + Header Code | Done 2026-12-10 |
| WI-25 | Hero slides 2–3: drop «مقاسات لحد 3XL» | D48 | Local image + dashboard upload | Done 2026-12-10 |
| WI-26 | Suits category thumbnail without the «الأكثر توفيرًا» badge | D49 | Local image + dashboard upload | Done 2026-12-10 |

### Source data (owner charts, 2026-12-10)
Single source: `store/catalog/size-charts/size-charts.yaml`. The images and the description tables are both built from it;
if a value changes, edit the YAML, re-run `scripts/size-charts.sh`, and update the 5 descriptions.

**Hoodie** (M–3XL). Width is measured armpit to armpit.

| المقاس | عرض الهودي | طول الهودي | الوزن المناسب |
|---|---|---|---|
| M | 58 سم | 68 سم | من 55 إلى 70 كجم |
| L | 60 سم | 70 سم | من 70 إلى 85 كجم |
| XL | 62 سم | 72 سم | من 85 إلى 100 كجم |
| 2XL | 64 سم | 74 سم | من 100 إلى 110 كجم |
| 3XL | 66 سم | 76 سم | من 110 إلى 120 كجم |

**Crewneck sweatshirt** (M–2XL). Width is measured armpit to armpit. Lengths are 4 cm shorter than the old table (64–70, was 68–74).

| المقاس | عرض السويت شيرت | طول السويت شيرت | الوزن المناسب |
|---|---|---|---|
| M | 58 سم | 64 سم | من 65 إلى 75 كجم ⚠ |
| L | 60 سم | 66 سم | من 70 إلى 85 كجم ⚠ |
| XL | 62 سم | 68 سم | من 85 إلى 100 كجم |
| 2XL | 64 سم | 70 سم | من 100 إلى 120 كجم |

E-1 (M and L overlap, 70–75 kg fits both): closed 2026-12-14, the owner keeps the chart as it is.

**Wide-leg sweatpants** (M–2XL). Same values as the live table, without 3XL.

| المقاس | عرض وسط البنطلون | طول البنطلون | الوزن المناسب |
|---|---|---|---|
| M | 58 سم | 102 سم | من 60 إلى 75 كجم |
| L | 60 سم | 104 سم | من 75 إلى 90 كجم |
| XL | 62 سم | 106 سم | من 90 إلى 105 كجم |
| 2XL | 64 سم | 108 سم | من 105 إلى 120 كجم |

What differs from the live tables: the «الطول المناسب» (height) column is removed (not in the owner's charts, D45); hoodie
weights change (55–70 … 110–120); crewneck lengths and weights change; 3XL rows stay only on the hoodie. Column order follows
the charts: size, width, length, weight. Names follow the website: «الهودي», «السويت شيرت», «السويت بانتس» / «البنطلون»
(the owner's draft charts said «الكرونيك» and «شروال وايد ليج», which the store does not use).

### Size-chart images (D46)
`scripts/size-charts.sh` → `store/catalog/size-charts/images/size-chart-{hoodie,crewneck,sweatpants}.webp` (+ `-master.png`).
One template for all three: 1200x1200 (1:1, same as the product photos, so the gallery does not jump), charcoal `#111111`
with a faint diagonal stripe, red `#DC2626` corner accents, white RED Line logo top-left, English kicker top-right, title
«جدول مقاسات <red>…</red>», flat garment drawing with the measured lines (العرض/الطول, or عرض الوسط/الطول for the pants),
2 note pills (how it is measured; «ملحوظة: المقاسات ± 1 سم»), and the full-width table (red header row, red size column).
Cairo only. webp ≈ 60 KB each. Approved by the owner before this spec was committed.

| Product | Gallery images added (last, in this order) | Sizes | Variants before → after |
|---|---|---|---|
| melton-oversized-hoodie | hoodie chart | M–3XL (unchanged) | 40 → 40 |
| melton-crewneck-sweatshirt | crewneck chart | M–2XL | 25 → 20 |
| melton-wide-leg-sweatpants | sweatpants chart | M–2XL | 30 → 24 |
| melton-oversized-hoodie-tracksuit | hoodie chart, sweatpants chart | M–2XL | 30 → 24 |
| melton-crewneck-sweatshirt-tracksuit | crewneck chart, sweatpants chart | M–2XL | 20 → 16 |

The hoodie tracksuit stops at 2XL because its pants stop at 2XL (one size selector covers both pieces, as today). Each image is
uploaded **once** through `#/upload-assets` (no product save, so the dashboard editor does not rewrite any description)
and attached to all products through the API PATCH. Done 2026-12-10 (E2), byte-identical. In `product.yaml` the chart is listed in `images` by its shared path `../../size-charts/images/size-chart-<key>.webp`
(the only shared media; each URL is recorded once, in `size-charts.yaml remote_url`).

### WI-23: product updates (D44–D47)
One full-object `PATCH /products/:id` per product (5 calls, one approval each), body built from a fresh `GET` (drop
`created_at`, `updated_at`, `parsed_categories`), existing variant ids kept for the sizes that stay.

**Changes per product:**
1. **Sizes:** 4 products drop the 3XL size option and its variants (one per colour). The hoodie keeps M–3XL. Prices, colours,
   colour order and Advanced Settings unchanged.
2. **Images:** chart image(s) appended after the colour photos (table above). Thumb and colour photos unchanged.
3. **Description:** features bullet «المقاسات: M، L، XL، 2XL» (hoodie: «… 2XL، 3XL»); the size section is rebuilt from
   `size-charts.yaml` in the bold-first-row format (no `<thead>`, the dashboard editor keeps it):
   ```html
   <h3>جدول المقاسات</h3>
   <table>
     <tbody>
       <tr><td><strong>المقاس</strong></td><td><strong>عرض الهودي</strong></td><td><strong>طول الهودي</strong></td><td><strong>الوزن المناسب</strong></td></tr>
       <tr><td>M</td><td>58 سم</td><td>68 سم</td><td>من 55 إلى 70 كجم</td></tr>
       …
     </tbody>
   </table>
   <p>عرض الهودي يُقاس من تحت الإبط إلى تحت الإبط.</p>
   <p>ملحوظة: المقاسات ± 1 سم. لو وزنك بين مقاسين، اختار المقاس الأكبر لو بتحب اللبس الواسع.</p>
   <p>وصورة جدول المقاسات موجودة في آخر صور المنتج.</p>
   ```
   **Suits (D47):** two tables under one «جدول المقاسات» heading, each with its own caption paragraph
   `<p><strong>الهودي</strong></p>` (or `<p><strong>السويت شيرت</strong></p>`) then `<p><strong>البنطلون</strong></p>`, each table
   with its own weight column (the top and pants weight ranges differ). The pants table on the suits has 4 rows (M–2XL).
4. Everything else in the description (English subtitle, saving line on suits, features) unchanged.

**Removing variants:** sending the full object without the 3XL variants and without the 3XL prop has not been tried yet
(adding variants this way is proven). The first PATCH (E4, `melton-crewneck-sweatshirt`) is the pilot: right after it,
`GET /products/:id` must show 20 variants, no 3XL, and the 20 old variant ids. If the 3XL variants are still there, stop:
remove the 3XL option in the dashboard instead, then send a full PATCH to restore the description (a dashboard save rewrites it).
No open order uses 3XL (only cancelled test orders exist); a 3XL item left in a visitor's cart would fail at checkout.

**Local files:** `product.yaml` (variations, variants, `images`, `remote_urls`; the hoodie tracksuit closes
`_open: size_guide_images`), `description.html`. `_sync.status: changed` → `synced` after verification.
**Accept (per product):** API: sizes in order (M→2XL, hoodie M→3XL), variant count as in the table, old variant ids kept,
prices/colours/thumb/colour photos/categories/Advanced Settings unchanged, chart URLs last in `images`. Live at 390 and 1440 px on
both domains: size buttons, chart image(s) in the gallery and opening full size, description table(s) with a bold header row,
no «3XL» on the 4 products.

### WI-24: size popup with every table (D47)
`redline-custom.js` F2 copies only the first `.product_description table`; on the suits it would show only the top table.
Change: copy every table in the description, each preceded by its caption (the `<p><strong>` just before it, if any), stacked
in the popup. Single products are unchanged (one table, no caption). The CSS rule that shrinks 6+ column tables on phones
(WI-11) no longer matches anything (all tables now have 4 columns); remove it in the same upload.
Ships before WI-23 on the suits (works with one or two tables). Preview with `LOCAL=1`, upload both files, update Header Code,
verify byte-identical on both domains, `mobile-menu-check.sh` and the product-page regression (buy button, badge, popup,
sticky bar, phone check, add-to-cart) on all 5 products.

### WI-25: hero sublines (D48)
Slides 2 (hoodies) and 3 (sweatpants) say «ألوان كتير ومقاسات لحد 3XL»; after WI-23 only the hoodie reaches 3XL. Rebuild
them with the default sublines of `scripts/hero-slides.sh` (no `SIZES_3XL`): «هودي وسويت شيرت أوفر سايز بألوان كتير تناسب كل ذوق»
and «قَصّة واسعة مريحة، وخامة ميلتون مبطنة ضد الوبر». Remove the `SIZES_3XL` switch from the script. Slide 1 unchanged.
4 images re-uploaded in the Home Builder; verify byte-identical from a rendered page on both domains (the slider loads
client-side), links unchanged, 390 and 1440 px. Ship together with or after the WI-23 PATCHes.

### WI-26: suits thumbnail without the badge (D49)
The suits saving banner on the homepage already carries the saving message, so the «الأكثر توفيرًا» tag on the
`melton-tracksuits` thumbnail is removed: drop `--badge "الأكثر توفيرًا"` from its `build` line in `scripts/category-thumbs.sh`
(keep the option for later use), rebuild, upload in the dashboard, verify byte-identical via `GET /categories/:id`, on the
category page and in the homepage tiles on both domains at 390 and 1440 px (the custom domain can serve the old thumb for about
a minute). The hoodies and sweatpants thumbnails do not change.

### Other places checked (no change needed)
Category intros and SEO texts say «مقاسات متعددة» (no range); suits saving banner, trust bar, announcement bar, policies and
WhatsApp templates mention no size. Not changed.

### Phase E steps (one approval per step)
All done and verified 2026-12-10. Removing variants by leaving them out of a full-object PATCH works (E4 pilot). E-1 (crewneck M/L weights) closed 2026-12-14: kept.

| Step | WI | Change | Where | Needs |
|---|---|---|---|---|
| E1 | all | Images approved; local edits: 5 `product.yaml` + `description.html`, JS/CSS (WI-24), hero script, thumbs script | Local | Owner approved the images |
| E2 | WI-23 | Upload the 3 chart images via `#/upload-assets`; record URLs, check byte-identical (done 2026-12-10) | Dashboard (owner) | Approval |
| E3 | WI-24 | Popup JS/CSS upload + Header Code (done 2026-12-10) | Dashboard upload | Approval |
| E4 | WI-23 | Pilot PATCH `melton-crewneck-sweatshirt` (3XL removed, chart, description); check the variant removal | API | Approval |
| E5 | WI-23 | PATCH the other 4 products (one approval each) | API | Approval; E4 passed |
| E6 | WI-25 | Hero slides 2–3 rebuilt and uploaded | Dashboard Home Builder | Approval |
| E7 | WI-26 | Suits thumbnail without badge uploaded | Dashboard category | Approval |
| E8 | all | Verify both domains (API + 390/1440 px), `synced`, change log, commit `store: phase E` | — | — |

Phase-C acceptance line «sizes M–3XL» now reads: hoodie M–3XL, the other 4 products M–2XL.

---

## Phase F: social links, fabric photos, reference-store ideas (2026-12-14)

Owner request 2026-12-14: add the Facebook, TikTok and Instagram links; use the real fabric photos (open point I-3 / D38);
take design ideas from three local brands (dxlr-eg.com, devotee-eg.com, mavin-wear.com). Decisions D50–D58 in
`spec-decisions.md` Round 13. Same rules as phases A–E: local file first → diff → approval per change → apply → verify on
both domains → `synced` → change log → commit.

| WI | Work item | Decision | Sync | Status |
|---|---|---|---|---|
| WI-27 | Social links: footer icons + `#/social-links` | D50 | Dashboard | Done 2026-12-14; Facebook page address pending apply |
| WI-28 | Fabric photo set: process 10 photos, build detail images | D51 | Local (new `scripts/fabric-media.sh`) | Done 2026-12-14 |
| WI-29 | Homepage section 6: fabric callout banner | D53 | Local image + Home Builder | Done 2026-12-14 |
| WI-30 | Product galleries: fabric detail images | D52 | Dashboard upload + API (full-object PATCH) | Done 2026-12-14 (both crewneck products get no fabric image) |
| WI-31 | Product page: fabric chips, trust row, delivery line | D54 | `redline-custom.js/.css` + Header Code | To build |
| WI-32 | Homepage FAQ «أسئلة بتتكرر» | D55 | `redline-custom.js/.css` + Header Code | To build |
| WI-33 | Homepage styling: category tiles, section titles | D56 | `redline-custom.css` + Header Code | To build |

**Open points (new):**
| # | Input | Affects |
|---|---|---|
| F-1 | Facebook **page** address. The link given (`facebook.com/share/19AqmV1VB9/`) is a share link that Facebook can expire or change, and it refuses automated checks. Open it on a phone, tap ⋯ → «Copy link» on the page itself, send that (`facebook.com/<name>` or `facebook.com/profile.php?id=…`). The share link is used until then **Resolved 2026-12-14** from the share link redirect: `https://www.facebook.com/profile.php?id=61596120346991` | WI-27 |
| F-2 | Is the crewneck sweatshirt lined with the **same** fleece as the hoodie? Yes → it gets the illustrative inside-hem shot (D52). No → it gets no fabric image. **Answered 2026-12-14: no** | WI-30 |
| F-3 | Is the crewneck sweatshirt lined inside? Its page and the crewneck tracksuit page say «مبطنة من جوه». Owner 2026-12-14: skip for now, not known | WI-11 |

### Reference stores: what we take and what we leave
Captured 2026-12-14 at 390 px and 1440 px (home + one product page each, read-only). All three run Shopify themes; only
ideas that the EasyOrders `sharp` theme, the Home Builder or our custom CSS/JS can do are taken.

| Pattern seen | Where | RED Line today | Phase F |
|---|---|---|---|
| Marquee bar with trust promises | all 3 | Have it (4 lines, D43) | Keep |
| Full-bleed photo hero, one button | all 3 | Have it (3 slides with text in the image) | Keep until the real shoot (D5) |
| «Detail» banner: full look + zoomed callouts («DETAIL DETECTED») | Devotee | No fabric section (I-3) | **WI-29** |
| Fabric/weight chips above the title («100% COTTON · 440 GSM», «HEAVYWEIGHT») | Mavin | Fabric only in the description | **WI-31 (a)** (no % or GSM until known, D33) |
| Icon row under the buy button (COD, easy returns, track order) | Mavin | Trust bar only on the homepage | **WI-31 (b)** |
| Delivery timeline (order placed → dispatched → delivered) | Devotee, Mavin | Days only in the shipping policy fold-out | **WI-31 (c)**, as a text line (no promised dates) |
| FAQ accordion above the footer | Devotee (home), Mavin (product) | None | **WI-32** |
| Category tiles: tall photo, name on the image, arrow | all 3 | Square tile, name under it | **WI-33** (CSS on the current thumbs) |
| Big centred section titles | all 3 | Theme default titles | **WI-33** |
| Colour dots under product cards | Mavin, DXLR | Have it | Keep |
| Bundle / set section | Devotee | Have it (suits banner + list) | Keep |
| Model height/size pill on the photo («Model is 172cm wearing S») | Mavin, DXLR | None | Deferred: needs I-6 (next shoot) |
| Customer reviews block | Devotee, Mavin | None | Deferred: real reviews only (D17, WI-17) |
| Popup, bottom app bar, %-off badges, star counts, payment logos, «complete the look», quick-add | various | — | Not adopted (D57) |

### Source photos (owner, 2026-12-13)
18 photos (the message said 15), 1600×1200 (one 1200×1600), all light grey («رصاصي فاتح»), shot on a white sheet in direct
sun. Every photo carries a burned-in timestamp (bottom left) and «REDMI Note 13» (bottom right), so each is cropped above
the bottom ~90 px. The RED Line tag card appears in most shots: keep it where the crop allows (it shows the brand).

Move them out of the repository root into `store/brand/assets/fabric/source/` with descriptive names (masters, never uploaded):

| Original (`WhatsApp Image 2026-12-13 at …`) | New name | Shows | Used in |
|---|---|---|---|
| `13.26.02 (4).jpeg` | `pants-inside-fleece.jpeg` | Pants leg folded open: fleece lining + seam | D1, banner main |
| `13.26.02 (1).jpeg` | `hoodie-hem-inside-fleece.jpeg` | Bottom hem turned open: fleece inside, rib bands | D2, banner callout |
| `13.26.02.jpeg` | `hoodie-cuff-rib-tag.jpeg` | Rib cuff + RED Line card | D3, banner callout |
| `13.26.01 (5).jpeg` | `hoodie-pocket-fleece.jpeg` | Hand opening the kangaroo pocket: fleece inside | D3 |
| `13.26.01 (4).jpeg` | `hoodie-pocket-rib-hem.jpeg` | Kangaroo pocket, rib hem, cuff | D3 |
| `13.26.02 (3).jpeg` | `hoodie-hood-back.jpeg` | Hood from the back, seams | D3 |
| `13.26.00 (4).jpeg` | `pants-waist-drawstring.jpeg` | Pocket, elastic waist, drawstring + card | D4 |
| `13.26.00 (1).jpeg` | `pants-waist-inside.jpeg` | Waistband from above: fleece inside | D4 |
| `13.26.03.jpeg` | `pants-thickness-hand.jpeg` | Hand lifting the fabric edge: thickness | D4 |
| `13.26.02 (5).jpeg` | `pants-folded-full.jpeg` | Whole folded pants (portrait) | D4 |
| `13.26.00 (2)`, `(3)`, `13.26.00`, `13.26.01 (1)`, `(2)`, `(3)`, `13.26.01`, `13.26.02 (2)` | `backup-01..08.jpeg` | Near-duplicates (waist, pocket, folded pants, sleeve, hood opening) | Backups |

### WI-28: fabric photo set (D51)
New `scripts/fabric-media.sh` (ImageMagick for photos, headless Chromium + local Cairo fonts for text, like
`hero-slides.sh`). One crop box per source in the script, so re-runs are identical.

**Processing (every photo):** crop (square or the needed ratio, always above the watermark strip) → resize → lift the
shadows only: a gamma 1.3 copy shown through an inverted, blurred luminance mask (`-blur 0x50 -level 8%,50% -negate`) →
`-unsharp 0x0.8+0.5+0.02` → webp q82. No saturation, hue or white-balance change. (The first recipe, a 45% soft-light
lift, turned the grey almost white on the full crops: mean brightness 184 against 140. The new one gives 144.)

**Outputs** (`store/catalog/fabric-details/images/`, shared by the products like `size-charts/`; a `*-master.png` next to each):
| Id | File (1200×1200 webp) | Content | Label (Cairo Bold, white on a dark 70% pill, bottom right) |
|---|---|---|---|
| D1 | `fabric-inside-fleece.webp` | `pants-inside-fleece` | «الخامة من جوه: مبطّنة فليس» |
| D2 | `fabric-hoodie-fleece.webp` | `hoodie-hem-inside-fleece` | «الهودي مبطّن من جوه» |
| D3 | `details-hoodie.webp` | 2×2 grid: pocket fleece / cuff + card / rib hem / hood back | «الجيب مبطّن» · «أساور رِب» · «ديل رِب» · «الكابيشون» |
| D4 | `details-sweatpants.webp` | 2×2 grid: waist + drawstring / waist inside / thickness / folded | «وسط أستك ورباط» · «الوسط مبطّن» · «خامة تقيلة» · «قَصّة وايد ليج» |
| D2c | `fabric-hoodie-fleece-illustrative.webp` | as D2, label for the crewneck (only if F-2 = yes) | «صورة توضيحية للخامة من جوه» |

Grid images: 4 tiles of 594×594 with 12 px white gutters, label per tile. Labels say only what the photo shows and what
D33 already approved (no «100% قطن», no %, no GSM).
**Accept:** contact sheet of all outputs at full size approved by the owner (step F1); every file 1200×1200, ≤ 500 KB,
no timestamp or «REDMI» text visible, grey looks the same as in the colour photos of «رصاصي فاتح».

### WI-29: homepage section 6, fabric banner (D53; closes I-3 / D38)
Platform `banner` section (full width, no crop, mobile image at ≤ 425 px, the whole image is the link, alt fixed to "banner").
Built by `scripts/fabric-media.sh` into `store/home/media/banners/`:
- **Desktop 1920×600** `fabric-desktop.webp`: right half (RTL start) dark `#111111` text panel: title «خامة ميلتون تقيلة
  مبطّنة من جوه», line «دافية ومش بتوبّر — شوف التفاصيل بنفسك», red `#DC2626` pill «تسوّق الهوديز ←». Left half: the
  `pants-inside-fleece` photo, plus 2 square callouts (`hoodie-hem-inside-fleece`, `hoodie-cuff-rib-tag`) with a 2 px
  white frame and small tags «مبطّن من جوه» / «أساور رِب»; one thin red leader line, from the fleece callout to the
  fleece in the photo (the main photo is the pants, so a cuff line would label the pants hem as hoodie ribbing).
- **Mobile 900×850** `fabric-mobile.webp`: photo with the 2 callouts on top (~60%), text panel below, same texts.
- Link `/collections/melton-hoodies`. Local `alt` (not sent): «خامة ميلتون تقيلة مبطنة من جوه — دافية ومش بتوبّر».

`home-builder.yaml`: add the section after «تشكيلة الشتاء», remove `fabric_banner_image` from `_open`, status `changed` →
`synced`. Spec §WI-08 row 6 is then done.
**Accept:** section order hero → trust → categories → suits banner → suits list → winter grid → fabric banner; both images
byte-identical on both domains; click opens the hoodies category; text readable at 390 px (title ≥ 40 px in the 900 px image);
390 / 1440 px screenshots.

### WI-30: product galleries (D52)
Upload the 4–5 images once via `#/upload-assets` (not on a product, so no description rewrite; byte-identical check),
record URLs in `store/catalog/fabric-details/fabric-details.yaml`. Then one full-object `PATCH /products/:id` per product
(fresh GET body, drop `created_at`, `updated_at`, `parsed_categories`; only `images` changes): detail images inserted after
the colour photos and before the chart image(s).

| Product | Detail images (in order) | Gallery after |
|---|---|---|
| `melton-oversized-hoodie` | D2, D3 | 8 colours + 2 + 1 chart |
| `melton-crewneck-sweatshirt` | none (F-2 = no) | 5 colours + 1 + 1 chart |
| `melton-wide-leg-sweatpants` | D1, D4 | 6 colours + 2 + 1 chart |
| `melton-oversized-hoodie-tracksuit` | D1, D3, D4 | 6 colours + 3 + 2 charts |
| `melton-crewneck-sweatshirt-tracksuit` | none (owner 2026-12-14: no crewneck photos) | 4 colours + 2 charts (unchanged) |

Pilot on the hoodie (F4), then the other 4 (F5, one approval each). Description, variants, prices, Advanced Settings and
categories must come back identical to the pre-PATCH GET. If a page stays stale > 1 min, send a no-change full PATCH.
**Local files:** `product.yaml` `images` / `remote_urls`; status `changed` → `synced`.
**Accept:** API `images` order as in the table, everything else identical; at 390 and 1440 px on both domains the detail
images show after the colour photos, open full size, and choosing a colour still switches to that colour's photo.

### WI-31: product page additions (D54)
In `redline-custom.js` / `.css` (product pages only, all 5 products):
- **(a) Fabric chips** under the price: 3 outline pills «ميلتون تقيل» · «مبطّن من جوه» · «ضد الوبر» (13 px, `#333333` text,
  1 px `#D4D4D4` border, 999 px radius, 6 px gap, wrap). Single source: one array in the script.
- **(b) Trust row** right under the form's order button: 3 equal columns, icon 22 px (the hosted trust PNGs from
  `home-builder.yaml`, no new upload) + 12 px text: «ادفع عند الاستلام» · «عاين قبل ما تدفع» · «استبدال مجاني 14 يوم».
- **(c) Delivery line** under the trust row: «🚚 التوصيل: 2–4 أيام عمل للقاهرة والجيزة، و5–7 لباقي المحافظات». When the
  form's governorate field changes: Cairo or Giza → «🚚 هيوصلك خلال 2–4 أيام عمل»; any other → «… 5–7 أيام عمل». Read the
  exact option values from the live form first; if they cannot be matched reliably, keep the static line. Text matches
  the approved shipping policy (WI-15); no dates are promised.
Rules: the sticky order bar (F1), size popup (F2), stock badge (F3), phone check (F4) and add-to-cart (F5) keep working; the
additions must not cover or move the order button's tap target; nothing on `/checkout`.
**Accept:** `LOCAL=1` preview first; then on both domains at 390 and 1440 px for all 5 products: chips, row and line visible
and right-aligned, governorate switch works, the 24-view regression passes, only Cairo loads, no new console errors.

### WI-32: homepage FAQ (D55)
`redline-custom.js` appends a block «أسئلة بتتكرر» after the last homepage section (above the footer), homepage only. Native
`<details>/<summary>` (keyboard accessible, no JS needed to open), one open at a time not required. Answers use only approved
texts (WI-15 policies, D43 prices, D33 fabric, D41 phone):

| Question | Answer |
|---|---|
| الدفع إزاي؟ | كاش عند الاستلام، وتقدر تعاين الأوردر قبل ما تدفع. |
| الشحن بكام؟ | 100 ج.م لكل المحافظات، ومجاني للطلبات من 1,500 ج.م. |
| الأوردر يوصل إمتى؟ | من 2 إلى 4 أيام عمل للقاهرة والجيزة، ومن 5 إلى 7 أيام عمل لباقي المحافظات. |
| أختار مقاسي إزاي؟ | افتح «جدول المقاسات» في صفحة المنتج. لو وزنك بين مقاسين، اختار الأكبر لو بتحب اللبس الواسع. |
| لو المقاس مش مظبوط؟ | الاستبدال مجاني خلال 14 يوم من الاستلام (مقاس أو لون)، والقطعة بحالتها الأصلية: مش ملبوسة، مش مغسولة، وبالتيكت. |
| ينفع أرجّع الأوردر؟ | أيوه خلال 14 يوم بنفس الشروط، ومصاريف الشحن على العميل، والمبلغ بيرجع خلال 7 أيام عمل من وصول القطعة لينا. |
| الخامة إيه؟ | ميلتون تقيلة، مبطّنة من جوه، ضد الوبر. |
| أتواصل معاكم إزاي؟ | واتساب أو تليفون: 01129236728 |

Style: max width 760 px centred, Cairo 15/16 px, 1 px `#E5E5E5` dividers,
red `+`/`−` marker. The phone is written `01129236728` without spaces (D3 lesson). Optional, owner choice: add a bullet
«الشحن 100 ج.م، ومجاني للطلبات من 1,500 ج.م.» to the shipping policy (page + Store Info) so the policy states the prices too.
**Accept:** shown once on the homepage on both domains at 390 / 1440 px, not on other pages; every answer matches the
policy texts word for word where quoted; opens/closes by tap and keyboard.

### WI-33: homepage styling (D56)
`redline-custom.css` only, homepage only (scoped under the theme's home sections; selectors confirmed with `LOCAL=1`):
- **Category tiles** (`.ab-cat-tile`): name on the image, bottom 35% dark gradient (`transparent → rgba(0,0,0,.65)`), white
  Cairo 700 16 px (20 px desktop), a 28 px white circle with `←` at the bottom left; keep the current thumbs and order.
- **Section titles** (categories, product lists, FAQ): centred, 800 weight, 22 px mobile / 28 px desktop, 40×3 px `#DC2626`
  bar under the title, 24 px space above the section.
- No change to product cards, hero, trust bar, banners or palette.
**Accept:** 390 and 1440 px on both domains: tile names readable on all 3 thumbs, titles centred with the red bar, trust bar
still 2×2 / 1×4, `mobile-menu-check.sh` passes, category pages unchanged.

### Next photo shoot brief (D58)
For the coming real shoot (D5, D36, I-6), from what these photos taught:
- **Light:** shade, an overcast day, or indoors next to a large window. No direct sun (it caused the hard shadows here).
- **Phone:** turn the watermark off (Xiaomi/Redmi camera → ⚙ → «Watermark» off; also the time stamp). Highest resolution, no zoom; step closer instead.
- **Background:** the same plain surface for every shot, ironed and wrinkle-free; same distance and angle per colour.
- **Per colour:** front, back, side on a model, plus 1 flat lay. **Per piece once (one colour is enough):** inside fleece,
  cuff, hem, pocket, waistband/drawstring, label. A dark colour shows the light fleece contrast best.
- **Fit line (I-6):** note the model's height, weight and size worn for each product.
- **Framing:** leave room around the item so it can be cropped square (1:1) and for the 9:14 mobile hero.

### Phase F steps (one approval per step)
| Step | WI | Change | Where | Needs |
|---|---|---|---|---|
| F1 | WI-28, 29 | Move/rename the 18 photos; write `fabric-media.sh`; build D1–D4 (+D2c) and the banner; owner approves the contact sheet | Local | Owner approval of the images; F-2 answer |
| F2 | WI-27 | `#/social-links`: Facebook, Instagram, TikTok on; theme footer social: Instagram, TikTok, Facebook before WhatsApp | Dashboard (owner) | Approval; F-1 (else the share link) |
| F3 | WI-30 | Upload detail images via `#/upload-assets`; record URLs; byte-identical | Dashboard (owner) | Approval |
| F4 | WI-30 | Pilot PATCH `melton-oversized-hoodie` (images only) | API | Approval |
| F5 | WI-30 | PATCH the other products (one approval each) | API | Approval; F4 passed |
| F6 | WI-29 | Banner upload + Home Builder section 6 after «تشكيلة الشتاء» | Dashboard (owner) | Approval |
| F7 | WI-31, 32, 33 | CSS/JS built and previewed with `LOCAL=1`, then upload both files + Header Code | Dashboard upload | Approval |
| F8 | all | Verify both domains (API + 390/1440 px, 24-view regression, menu check); `synced`; AGENTS.md change log; CHANGELOG section + next minor tag; commit `store: phase F` | — | — |

**F2 verification:** footer icons visible and white on both domains at 390 / 1440 px, each opens the right profile in a new
tab; `theme.yaml` and `social-links.yaml` `synced` after the owner confirms the `#/social-links` save (not in public data).
