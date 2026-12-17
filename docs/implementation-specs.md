# RED Line: implementation specs (blueprint alignment)

Version 1.3, 2026-12-16: Phase G added (WI-34 to WI-42: order export, bilingual, premium theme, videos). Version 1.2, 2026-12-10: Phase D added (WI-20 to WI-22: phone, mobile menu colour, free-shipping threshold). Version 1.1, 2026-12-09 (owner inputs: sizes accepted, policies/templates approved, fabric photo and pixels left as open points). Built from:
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
| WI-27 | Social links: footer icons + `#/social-links` | D50 | Dashboard | Done 2026-12-14 |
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

---

## Phase G: bilingual, premium redesign, videos, order export (2026-12-16)

Owner request 2026-12-16: (1) the website in **Arabic and English**; (2) take the whole website to a **maximum-premium**
level, a theme change is acceptable; (3) use the 12 new videos (whole, cut, or as stills) and optimize them for the web;
(4) find out how orders can be extracted, and fill the courier Excel template in the repo root. Decisions D59–D70 in
`spec-decisions.md` Round 14 (all **Proposed** until the owner confirms). Same rules as phases A–F: local first → diff →
approval per change → apply → verify on both domains → `synced` → change log → commit.

| WI | Work item | Decision | Sync | Depends on |
|---|---|---|---|---|
| WI-34 | Order export to the Speedaf template (script) | D67, D68 | Local script, API **read-only** | G-5, G-6 (weight, insured value) |
| WI-35 | Platform investigation: languages, couriers, order export, video upload, theme source | D59, D62, D65 | Owner screenshots + read-only checks | — |
| WI-36 | Video set: cut list, web exports, posters, stills | D64, D66 | Local (new `scripts/video-media.sh`) | G-4 |
| WI-37 | Video hosting | D65 | Dashboard upload, or Cloudflare R2 + 1 DNS record | WI-35 result |
| WI-38 | English content: dictionary + catalog + pages | D60 | Local, then plugin / API / theme data | G-1, G-2 |
| WI-39 | Text out of images (hero, banners, size charts, fabric labels) | D61 | Local scripts + uploads | WI-40 |
| WI-40 | Own custom theme «redline» (premium design system, RTL + LTR) | D62, D63, D69 | EasyOrders theme CLI (preview tunnel), then `#/themes` | WI-35, G-9 |
| WI-41 | Product pages: videos, model stills, fit line | D64, D66 | API (full-object PATCH) + theme | WI-36, WI-37, G-8 |
| WI-42 | Go-live, rollback, quality bar | D69 | `#/themes` switch | all above |

### What was checked (2026-12-16, read-only)
- **Videos** (repo root, `redline 1.mov` … `redline 12.mov`, 430 MB): all H.264 1080×1920 portrait, 30 fps, BT.709 SDR, AAC
  audio, 12–47 s, ~10 Mbit/s, shot 2026-12-14. Contact sheets of 8 frames each were reviewed (table below).
- **Excel** (`النموذج  -2026-1.xlsx`): a **Speedaf** bulk-waybill template. Sheet `0` (row 1 groups, row 2 headers, data
  from row 3) with dropdowns; hidden sheet `Sheet` (519 delivery areas, named range `area`); sheet «بيانات العنوان لسبيداف»
  (area / city / label). The 519 areas are **districts** in 85 cities, not governorates.
- **Orders API**: `GET /orders/short/:n` works by sequential order number; `#1–#3` are the canceled test orders, `#4`
  returns 400, so **no real order exists yet**. An order holds `full_name`, `phone`, `phone_alt`, `government`
  (governorate), `address`, `sa_national_address` (maps link), `note`, `total_cost`, `payment_method`, `status`,
  `cart_items[]` (product name/slug, quantity, price, variant «اللون»/«المقاس»).
- **Languages**: live `appSettings.lang = "ar"`, one language only. The EasyOrders theme docs
  (`developers-docs.easyorders.ai/themes/`) reference a **Multi-language plugin**: a theme puts `header-lang-btn` /
  `header-lang-mobile` + class `lang-btn` + event `lang-click` on its language control, and the storefront hides it while the
  plugin is off. Nothing documents which languages, whether product texts are entered per language, whether the direction
  flips, how a theme reads the active language, or the price. → investigation WI-35.
- **Custom themes**: LiquidJS sections (header, footer, slider, categories, product lists/grids, gallery, product details,
  description, breadcrumbs, reviews, fixed buy button, thanks, invoice, blog, plus own home sections); per-product extra
  fields via `product-data-schema.json` (`product_theme_data`). The platform keeps the **variant pickers, cart, checkout
  form and same-page order form**. CLI: `npm i -g easyorders` → `easyorders theme create` → `easyorders theme dev` (local
  server + Cloudflare tunnel, store opened with `?load_theme=…`, visible only to the browser that has the preview cookie);
  login is a token the owner approves in the dashboard (`#/approve-cli-token`). Upload: folder/zip in the dashboard. This is
  the documented theme tool, not the dashboard's private API.
- **Courier integrations / order export**: the dashboard docs mention export «in different formats», «resend to shipping
  companies», a Google Sheets app and courier integration in `#/shipping`, but name no format, columns or courier. → WI-35.
- **Current custom assets**: `redline-custom.css` 213 lines (only 1 physical left/right rule, so LTR is cheap);
  `redline-custom.js` 378 lines with 59 Arabic strings (become dictionary keys). Gallery rules list image ids (fragile).

### Ways to get orders out (answer to request 4)
| # | Route | What you get | Status |
|---|---|---|---|
| 1 | Dashboard → Orders → Export | A file from the dashboard (format/columns not documented) | Owner exports once (test orders) and shares the column list (G-7) |
| 2 | Google Sheets app (`#/plugins`) | New orders appended to a Google Sheet automatically | Columns not documented; optional |
| 3 | Webhook «order created» → Google Apps Script → Google Sheet in Speedaf column order | Automatic, free; needs a webhook secret kept in Apps Script | Later option (after WI-34 proves the mapping) |
| 4 | **Public API by order number → local script → Speedaf `.xlsx`** | The exact template, filled, dropdowns kept | **WI-34, recommended first**: works today, no new account |
| 5 | Speedaf built into `#/shipping` (if listed) | Orders sent to Speedaf from the dashboard, no Excel at all | Owner checks the courier list (WI-35); if present it beats all of the above |

### WI-34: order export to the Speedaf template (D67, D68)
New `scripts/orders-to-speedaf.py` (python3 stdlib only; GET only; ≤ 40 calls/min, 1.6 s between calls).
- **Input:** `--from N --to M`, or default «since last export» (state in `exports/.exported.json`); stops after 2
  consecutive 400s. Status filter default `confirmed` (after the WhatsApp confirmation of WI-16), `--status` to change.
  An order already exported is skipped unless `--reexport N` (no double shipment).
- **Template:** `store/operations/speedaf/template.xlsx` (the owner's file, moved in step G0). The script copies it and
  writes cells as inline strings into `xl/worksheets/sheet1.xml` from row 3; every other part stays byte-identical, so the
  dropdowns (`B`, `H`, `L`, `O`) keep working. Output: `exports/speedaf/<YYYY-MM-DD_HHMM>_speedaf.xlsx` +
  `<…>_review.txt`.
- **One row per order:**

| Col | Header | Value |
|---|---|---|
| A | رقم بوليصة العميل | `short_id` (e.g. `1005`) |
| B | نوع البضاعة | `Normal` |
| C | اسم البضاعة | `هودي ميلتون أوفر سايز (برجاندي / XL) ×2 + …` (Speedaf length limit: G-6) |
| D | العدد | sum of quantities |
| E | وزن الطلب | Σ quantity × `shipping_weight_kg` from each `product.yaml` (new field, **G-5**; empty until known) |
| F | قيمة التحصيل | `total_cost` (COD amount incl. shipping) |
| G | مبلغ ضمان السعر | per G-6 (empty / items value) |
| H | السماح بفتح الحزمة | `Yes` (the policy promises inspection before payment) |
| I | ملاحظة | `note` + «تليفون بديل: …» when `phone_alt` is set |
| J | الاسم | `full_name` |
| K | هاتف | `phone` normalized to `01XXXXXXXXX` |
| L | منطقة | matched Speedaf label (below) or **empty for manual pick** |
| M | عنوان المرسل إليه | `government` + `address` (+ maps link if present) |
| N | البريد الإلكتروني | empty (email field is off) |
| O | طريقة التوصيل | `Deliver` |

- **Area matching (column L):** `store/operations/speedaf/areas.yaml` generated from the template (519 rows) plus a
  hand-written `governorate → Speedaf cities` table (27 governorates → 85 cities; drafted, confirmed by the owner/Speedaf).
  Normalize Arabic (أ/إ/آ→ا, ة→ه, ى→ي, drop tatweel/diacritics, optional «ال»), search the address for area names within
  the governorate's cities: exactly one hit → fill; none or several → leave empty and list the order with its candidates in
  `_review.txt`, so the owner picks it from the dropdown in Excel. Expect manual picks at first; the hit rate is reported.
- **Better input (small dashboard change, approval):** `#/checkout-fields` address helper text «اكتب المنطقة أو الحي، ثم
  الشارع ورقم العمارة» (English version in WI-38).
- **Privacy:** exports hold customer data and the repository is public: `exports/` is gitignored and `chmod 700`; nothing
  from an order is printed to the terminal beyond counts; old exports are deleted after an owner-chosen period.
- **Not in scope:** changing order status (e.g. `waiting_for_pickup`) after export. Possible later via
  `PATCH /orders/:uuid/status`, one approval per batch.
**Accept:** a sample from the 3 canceled test orders (`--status any`) opens in Excel/LibreOffice with all dropdowns working,
values in the right columns, review file correct; the owner confirms with Speedaf that the file is accepted **without**
submitting test shipments (G-6). Script re-run with no new orders writes nothing.

### WI-35: platform investigation (D59, D62, D65)
Owner does these in the dashboard and sends screenshots; nothing is switched on without a separate approval.
| # | Check | Decides |
|---|---|---|
| a | `#/plugins`: is a «Multi-language» / «اللغات» app listed? Price? Open its settings (do not activate yet): languages offered, per-language fields for products/categories/pages, auto-translation, direction | Bilingual route (below) |
| b | Product editor: any «English name / description» field once the plugin is on (checked on a hidden test copy only if needed) | Where English catalog text lives |
| c | `#/shipping` → courier integration list: is **Speedaf** there? | Route 5 vs WI-34 |
| d | Orders → Export on the test orders: file type and columns | Route 1 |
| e | `#/upload-assets` and the product image uploader: is an `.mp4` accepted? size limit? hosted URL? | WI-37 |
| f | `#/themes` → the `sharp` theme: is its source visible in the built-in code editor (download/zip)? | WI-40 starting point |
| g | CLI login: owner approves one `easyorders` CLI token for theme preview | WI-40 preview |

**Bilingual route (decided after a/b):**
- **N, native:** the plugin offers per-language content + UI strings + LTR → use it; our theme adds the `lang-btn` control
  and reads the active language for its own texts.
- **H, hybrid (expected):** the plugin switches platform UI strings (buttons, checkout labels) but not catalog text → English
  product names/descriptions go into `product_theme_data` fields (`name_en`, `subtitle_en`, `description_en`) defined in the
  theme's `product-data-schema.json`; theme texts come from `store/theme/i18n/{ar,en}.yaml`.
- **C, custom only (no plugin):** the theme's own switcher (cookie `rl_lang`) translates theme texts and catalog text, but
  platform-rendered parts (checkout labels, variant headings, cart) stay Arabic. Owner decides if that is acceptable.
- **Not adopted:** a second English store (`en.redline-wear.com`): two catalogs, two order streams, double upkeep.
Known limit in every route: unless the plugin gives `/en/…` URLs, English pages are not separately indexed by Google; SEO
stays Arabic-first.

### WI-36: video set (D64, D66)
Sources move to `store/brand/assets/video/source/` (gitignored: 430 MB; masters stay on the owner's disk and backup). Cut
list in `store/brand/assets/video/videos.yaml` (source, in/out seconds, crop, outputs), built by `scripts/video-media.sh`
(ffmpeg + ImageMagick), so re-runs are identical. Colour names below are what the frames look like: the owner confirms
them against the catalog (G-4).

| # | Length | Content (contact sheet) | Use on the site |
|---|---|---|---|
| 1 | 47 s | Unboxing at home: package arrives, RED Line bag opened, hoodie + pants laid out, then worn (off-white crewneck, grey pants) | Home section «اللي هيوصلك» (what you get), 10–12 s cut |
| 2 | 24 s | Talking to camera in a black hoodie tracksuit; later a jacket that is not a RED Line product | Social only (not on the site) |
| 3 | 32 s | Talking beside the pieces on a chair; inside-fleece close-up of the off-white hoodie | Fabric section: the close-up part (~6 s), no sound |
| 4 | 26 s | Light-grey hoodie tracksuit, seated, pocket/drawstring close-ups, talking | Hoodie-tracksuit gallery video (muted, captions not needed) |
| 5 | 17 s | Blue light: black tank → puts on the light-grey hoodie tracksuit, ends on the logo card | Hoodie-tracksuit gallery or category header loop |
| 6 | 13 s | Split screen of 3: off-white / dark navy / light-grey hoodie with dark pants | **Hoodie gallery video** (colours side by side) |
| 7 | 20 s | Hoodie lookbook (dark navy, light grey, off-white), orange light, walk + turn | Hoodies category header loop; stills (front/back/side) |
| 8 | 37 s | Crewneck lookbook (dark navy, light grey, off-white), red light | Crewneck gallery video; stills |
| 9 | 32 s | Hoodie close-ups: sleeve, pocket, hood, rib | Fabric/detail loop; detail stills |
| 10 | 18 s | Crewneck + hoodie close-ups: hem, drawstring, cuff | Fabric/detail loop |
| 11 | 41 s | Outdoor brand film: Egyptian decorated trucks, mosque street, off-white crewneck + light-grey pants | **Homepage hero loop** (8–10 s) |
| 12 | 12 s | Split screen of 3: off-white / light-grey / dark navy crewneck | **Crewneck gallery video** |

**Web exports** (from `videos.yaml`):
- **Loops (hero, category, detail):** 6–10 s, no audio track (`-an`), 720×1280 H.264 High, CRF 26–28, 30 fps,
  `-movflags +faststart`, ≤ 2.5 MB; seamless loop point chosen by hand; poster = first frame, webp ≤ 100 KB.
- **Gallery videos:** 10–15 s, 720×1280, CRF 27, no audio, ≤ 4 MB; poster webp.
- **Desktop hero:** the sources are portrait, so the desktop hero is a split layout (video panel 9:16 on one side, headline
  and button on the other), not a stretched crop.
- **Stills:** sharpest frames (ffmpeg `thumbnail` filter, then by eye) → 4:5 crop 1080×1350 webp q82 (+ png master): per
  colour seen, front / back / side on the model, plus detail stills. These add the model and back photos that D36 waited
  for. 1080 px wide limits zoom; still better than no model shot.
- `media-specs.yaml` gets `video_loop`, `video_gallery`, `video_poster`, `model_still` entries; `product_video max_mb` 20 → 6.
- Playback rules (theme): `muted autoplay loop playsinline preload="none"` + poster, start only when on screen
  (IntersectionObserver), no autoplay when `prefers-reduced-motion` or `Save-Data` is set (poster only), never sound
  without a tap.
**Accept:** contact sheet of all stills and a preview page of all loops approved by the owner (step G3); each file within
its size limit; no logo card in a loop unless it is the end of the film.

### WI-37: video hosting (D65)
1. **Preferred:** EasyOrders hosting, if WI-35e shows `.mp4` uploads with a public URL (product media or `#/upload-assets`).
2. **Fallback:** Cloudflare R2 bucket (free tier 10 GB, no egress fee) served from `media.redline-wear.com`. Needs R2
   enabled on the account, a token with R2 rights (new `.env` variable), and **one new DNS record** (Rule 4: approval +
   change-log entry). The 2 store CNAMEs are not touched.
3. **Not adopted** for site videos: YouTube embeds (heavy player, branding, no clean loop).
Record every URL in `videos.yaml` `remote_url`. **Accept:** each URL returns 200 with `video/mp4`, byte-identical to local,
plays inline on iPhone Safari and Android Chrome (the owner checks once on a phone).

### WI-38: English content (D60)
- **Single source:** `store/theme/i18n/ar.yaml` and `en.yaml` (every theme/custom string: header, footer, trust bar, FAQ,
  chips, delivery line, size popup, add-to-cart messages, phone-check error, announcement lines); per product
  `name_en`, `subtitle_en`, `description_en.html`; per category `name_en`, `intro_en`; per page `<slug>.en.html`; SEO
  `title_en`, `description_en`.
- **Drafting:** Claude drafts the English; the owner approves (G-2). Voice: short, confident, premium («Heavy melton.
  Fleece-lined. Built for winter.»); no claims beyond the approved facts (D33 fabric, D34 delivery, D43 shipping, WI-15
  policies). Prices `EGP 849`; phone `01129236728`; Arabic stays Egyptian colloquial as today.
- **Check:** a script lists any key missing in one language and, on the rendered English view, any Arabic text outside an
  allowlist (customer-entered data, the logo).

### WI-39: text out of images (D61)
Baked-in Arabic text cannot switch language and looks soft on large screens.
| Image | Today | Phase G |
|---|---|---|
| Hero slides (3 × desktop/mobile) | Text in the image | Replaced by the video hero + HTML headline/button per language |
| Suits saving banner (2) | Text + prices in the image | Theme section: photo + HTML text (prices from the products) |
| Fabric banner (2) | Text in the image | Theme section: photo/loop + HTML text |
| Size charts (3) | Arabic labels | Rebuilt by `size-charts.sh` with bilingual labels («المقاس / Size», …); numbers unchanged |
| Fabric detail images (5) | Arabic labels | Rebuilt by `fabric-media.sh` with bilingual labels; same crops |
| Category thumbs (4) | No text | Replaced by tall 4:5 stills from WI-36 (name rendered by the theme) |
Gallery images are re-uploaded once (new ids), so the id-based gallery CSS rules go away with WI-40.

### WI-40: own custom theme «redline» (D62, D63, D69)
Built locally in `store/theme/redline-theme/` (git-tracked), previewed through the CLI tunnel on the real store (visitors
keep seeing `sharp`), switched live only in step G8. `sharp` stays installed and untouched as the rollback.

**Design system (D63)**
- **Colour:** unchanged 3 colours (`#111111`, `#FFFFFF`, `#DC2626`) + neutrals `#F5F5F4`, `#E5E5E5`, `#737373`; red only for
  the order button, price emphasis and one accent per section.
- **Type:** Cairo for both languages (one family, already self-hosted, Latin included), weights 400/600/800; scale
  12/14/16/20/28/40/56 px (mobile max 40); tight headline tracking, generous line height for Arabic body (1.8).
- **Grid and rhythm:** 4-px base, section spacing 64 px mobile / 120 px desktop, max content width 1320 px, product cards
  4:5, videos 9:16, one image ratio per context.
- **Motion:** fade/translate ≤ 250 ms, no parallax, no autoplay carousels; `prefers-reduced-motion` respected.
- **Direction:** all CSS with logical properties (`margin-inline-start`, `inset-inline-end`, `text-align: start`); icons
  that point (arrows) mirror in LTR; `<html dir>` and `lang` follow the active language.

**Templates**
| Area | Design |
|---|---|
| Announcement bar | Thin `#111111` bar, 1 static line on mobile (rotating every 5 s), 4 lines from `i18n` |
| Header | Transparent over the hero, solid on scroll; logo centred on mobile; menu, search, cart; **AR/EN switch** with the plugin hooks (`header-lang-btn`, `lang-btn`) |
| Home | 1 video hero (WI-36 #11, split layout on desktop) → trust strip (4 icons, one line) → «تسوّق حسب القسم» 3 tall 4:5 tiles → suits section (photo + live prices + saving line) → hoodies lookbook loop + products → winter grid → fabric section (detail loop + 3 callouts) → «اللي هيوصلك» unboxing cut → FAQ → footer |
| Category | Header with the category loop or still, intro in a slim card, 2-column grid (mobile) / 4 (desktop), second image on hover (desktop) |
| Product | Gallery: colour photos → model stills → video → fabric details → size charts; title, English/Arabic subtitle, price, chips; platform variant pickers and order form styled to the system; trust row; delivery line; accordion «الخامة» / «المقاسات» / «الشحن والاستبدال»; fit line «الموديل طوله … ولابس …» (G-8); sticky order bar on mobile |
| Footer | 3 columns (shop, help, contact), social icons, policies, © line; no payment logos |
| Thank-you / invoice | Theme `thanks` section: order number, WhatsApp confirmation note (WI-16), «تابع التسوّق» |

**Ported from `redline-custom.js/.css`:** sticky bar (F1), size popup (F2), stock badge (F3), phone check (F4),
add-to-cart (F5), chips/trust row/delivery line (WI-31), FAQ (WI-32), tile and title styling (WI-33), checkout header,
cart-drawer colour fix. What the theme renders itself moves into sections; what touches platform parts (phone check, cart
API, form styling) stays in a slimmer script loaded by the theme. Header Code then loads only what is still needed.
**Accept (preview, both languages, 390 and 1440 px):** every page type renders with real data; all ported features pass
the existing 24-view regression and `mobile-menu-check.sh` (adapted to the new header); LTR has no mirrored-wrong element;
see the quality bar in WI-42.

### WI-41: product pages with videos and model stills (D64, D66)
One full-object `PATCH /products/:id` per product (fresh GET; images only): model stills after the colour photos, then the
`.mp4` gallery video if the gallery accepts an mp4 URL (`easyorders-guide.md` §6), else the theme shows it from
`product_theme_data.video_url`. Fit line from G-8. Pilot on the hoodie (video #6, stills from #7), then one approval each.
| Product | Video | Stills from |
|---|---|---|
| `melton-oversized-hoodie` | #6 | #7, #9 |
| `melton-crewneck-sweatshirt` | #12 | #8, #10 |
| `melton-oversized-hoodie-tracksuit` | #5 or #4 | #4, #5 |
| `melton-crewneck-sweatshirt-tracksuit` | #8 (cut) | #8, #11 |
| `melton-wide-leg-sweatpants` | — (no pants-only video) | #7, #8 (pants crops) |
**Accept:** API images identical to the plan, everything else identical to the pre-PATCH GET; colour switching still selects
that colour's photo; video plays muted inline with its poster.

### WI-42: go-live and quality bar (D69)
**Quality bar** (measured in the preview, then live on both domains):
- Mobile (390 px, throttled 4G in headless Chromium): LCP ≤ 2.5 s on home and product pages, CLS < 0.1, home transfer
  before interaction ≤ 1.5 MB (video starts after load). This also closes the open «throttled-4G load-time» item.
- Text contrast WCAG AA; visible focus states; every image has alt text in the active language; tap targets ≥ 44 px.
- No console errors from our code; no English text on the Arabic view and no Arabic UI text on the English view (WI-38 check).
- No demo/placeholder text, no baked-in text left in hero/banners, one image ratio per context.
**Go-live (G8):** owner switches `#/themes` to «redline» (approval). Then: custom domain vs native URL identical, both
languages, all page types, test order on a phone (owner; canceled via API with approval), menu check, regression.
**Rollback:** switch `#/themes` back to `sharp` (restores today's store; Header Code still loads the old CSS/JS until the
cleanup step, so the cleanup comes only after 7 quiet days).

### Phase G steps (one approval per step)
| Step | WI | Change | Where | Needs |
|---|---|---|---|---|
| G0 | 34, 36 | Move videos to `store/brand/assets/video/source/` and the template to `store/operations/speedaf/template.xlsx` (both gitignored: size; third-party file with a person's name in its metadata); add `exports/` to `.gitignore` | Local | Owner OK |
| G1 | 34 | `orders-to-speedaf.py`, `areas.yaml`, governorate table; sample file from the test orders | Local, API GET | G-5/G-6 for full columns |
| G2 | 35 | Investigation a–g | Owner screenshots | — |
| G3 | 36 | `video-media.sh` + `videos.yaml`; loops, posters, stills; owner approves the contact sheet | Local | G-4 |
| G4 | 38 | English drafts for every key, owner review | Local | Route from G2 |
| G5 | 39, 40 | Theme build + bilingual images, previewed via the CLI tunnel | Local + preview | G2 f/g, G-9 |
| G6 | 40 | Owner reviews the preview (both languages, phone + desktop) and approves the look | Preview | — |
| G7 | 37, 38, 41 | Video hosting (DNS record if R2), English content into the store, product PATCHes (one approval each), checkout helper text | API / dashboard / Cloudflare | Each its own approval |
| G8 | 42 | Theme switch, full verification, rollback ready | Dashboard | Approval |
| G9 | all | Header Code cleanup after 7 days; docs, AGENTS.md change log, CHANGELOG + tag; commit `store: phase G` | — | — |

G1 does not depend on the other steps and can start now; G2 decides the bilingual route and the hosting.

**Open points (new):**
| # | Input | Affects |
|---|---|---|
| G-1 | Multi-language plugin: exists? languages, per-language fields, direction, price (WI-35 a/b) **Partly answered 2026-12-16** (read-only dashboard check, below): the plugin exists and is free; its settings show only once it is switched on | WI-38, WI-40 route |
| G-2 | Approval of the English texts (drafted in G4) | WI-38 |
| G-3 | Video hosting choice if EasyOrders refuses `.mp4` (R2 needs a billing method on the Cloudflare account) | WI-37 |
| G-4 | Colour names in the videos (dark navy = «جنزاري» or «اسود»? off-white = «اوف وايت»?); videos 2–4 speech: OK to use the people and voices on the site? **People and voices: OK (owner 2026-12-16).** Colour names still open; working assumption: the dark shade is «جنزاري» when it reads blue on screen, else «اسود», checked against the catalog photos in G3 | WI-36, WI-41 |
| G-5 | Packed weight per product (kg) for Speedaf column E. **Assumed 2026-12-16** (owner asked to assume): hoodie 1.0, crewneck 0.9, sweatpants 0.8, hoodie tracksuit 1.8, crewneck tracksuit 1.7 kg (`shipping_weight_kg`, marked assumed). Still open: weigh one packed parcel of each | WI-34 |
| G-6 | Speedaf: value for «مبلغ ضمان السعر», name-length limit, whether this template is current, how to validate a file without creating shipments. **Assumed 2026-12-16:** insured value left empty (optional cover, extra fee), goods name cut to 100 characters, template current; the owner sends the sample to the Speedaf account manager to check before the first real upload. Still open | WI-34 |
| G-7 | Dashboard order export: format and columns (WI-35 d) | Route 1 |
| G-8 | Model in the videos: height, weight, size worn per product (= I-6). **Requested by the owner 2026-12-16, not received.** **Round 3 (2026-12-17): theme now shows assumed values (180 cm / 78 kg / L) until real ones arrive** (`theme_data` fit_height / fit_weight / fit_size; ASSUMED, replace when the owner sends the real ones). The product page also shows a «Garment measurements» table per size from `size-charts.yaml` | WI-40 fit line |
| G-9 | OK to build our own theme (several sessions of work), or stay on `sharp` with CSS only (cheaper, less premium, bilingual limited to route C quality) **Answered 2026-12-16: build our own theme** (D62 confirmed) | WI-40 |

### Owner answers and dashboard findings (2026-12-16, round 2)
Owner answers: own theme (G-9, D62 confirmed); the people and voices in videos 2–4 may be used (G-4); weights, insured value
and the model's measurements are assumed for now and stay open (G-5, G-6, G-8); the platform checks are done by Claude with
the dashboard login token instead of owner screenshots (WI-35).

**WI-35 results (read-only, dashboard token, GET only, 2026-12-16):**
| # | Check | Result |
|---|---|---|
| a | Multi-language plugin | Listed as «Multi language» (`multi-lang`, id `d0b3de15-…`), **price 0**, «automatically or manually translate the store into multiple languages». Not active (`is-active` → «plugin not active»). Store `lang` is `ar`. Languages offered, per-language product fields and LTR switching show only after it is switched on |
| b | English product fields | Unknown until the plugin is on (next: switch it on, read its settings, switch the storefront button off again; one owner approval, free, reversible) |
| c | **Speedaf in the courier list** | **Yes.** The dashboard has a built-in Speedaf integration (`#/shipping`): app code, secret key, customer code and platform source, «issued offline through your Speedaf sales contact»; settings for parcel type (Express PT01), delivery type (DE01), payment method (monthly account PA02 typical), currency and «allow customer to open parcel before payment». Not configured |
| d | Dashboard order export | `/orders/excel` exists (file export); columns not read (no real orders) |
| e | Google Sheets app | `sheet` app exists («send your orders to sheet»), none configured |
| f/g | Theme source, CLI login | Not checked yet (needs the CLI token approval, step G5) |

Only active app: `vpn-block`. Consequence for orders: **route 5 (Speedaf built in) is the target**: the owner asks the Speedaf
account manager for the 4 API values, then the orders go to Speedaf from the dashboard without Excel. WI-34 (the Excel script)
stays as the bridge until then and as the fallback.

### Reference stores, round 2: the bar for the «redline» theme
Re-captured 2026-12-16 (390 px home + product page each, 1440 px home for Mavin and DXLR). The owner wants the new theme
**as good as or better than** these three. All three are Shopify, **English only, left-to-right**: none is bilingual, so a
clean Arabic/English switch is where RED Line can beat all of them.

| Area | Mavin (strongest) | Devotee | DXLR | «redline» target |
|---|---|---|---|---|
| Hero | Full-bleed dark campaign photo, huge display type, group of models, «LIVE NOW» + one button | Full-bleed model photo, one button | Large photo (soft on mobile), marquee under it | Video hero (#11) with sharp HTML type; group/lookbook still as the poster; one button |
| Photography | Every product on a model, same studio light and off-white backdrop | Same model and backdrop across the catalog | Model on white | **Biggest gap today.** Model stills from videos #7/#8 on one consistent backdrop; colour photos keep the flat-lay as second image |
| Product cards | 4:5 model photo, badge (NEW / RESTOCKED), colour dots, fit name («Wide Leg»), rating | 4:5 photo, add-to-cart under the card, rating | Photo, colour dots | 4:5 model photo, colour dots, fit name («Oversized», «Wide-leg»); no fake badges or ratings (D17/D18) |
| Category tiles | 4 tall tiles, name on the photo | 2 columns of tall tiles, name + arrow | — | 3 tall 4:5 tiles with name on the photo (have the styling since WI-33; new stills) |
| Product page | Fabric chips («100% COTTON · 440 GSM»), size chart + size help, delivery timeline with dates, icon row, accordions (description / size & fit / material), reviews | Size per piece of a set, «runs large» note, timeline, FAQ | Recommended products | Have chips, trust row, delivery line, size popup (Phase F); add accordions, model fit line (G-8), gallery video, «complete the look» row from the same category |
| Type | Bricolage Grotesque / Poppins (grotesk, uppercase titles) | Serif, burgundy brand colour | Bodoni Moda + Inter | Cairo for both languages, uppercase tracked Latin titles, one red accent |
| Extras | Email popup, reviews app | Bundles, reviews | Bottom app bar, wishlist | Not adopted (D57 stands): popup, app bar, %-off badges, fake stars, payment logos |

Accept (added to WI-42): side-by-side screenshots of «redline» vs Mavin at 390 and 1440 px (home + product) reviewed by the
owner in G6; «redline» must not be weaker on hero, photography consistency, card layout or product-page information.

**G1 built (2026-12-16):** `scripts/orders-to-speedaf.py` as specified above, with these differences: weights, insured value,
name limit and the governorate table live in `store/operations/speedaf/speedaf.yaml` (not in `product.yaml`, so synced product
files stay untouched); orders seen with another status (e.g. still pending) are kept in `exports/.exported.json` `waiting` and
checked again on the next run; a city-wide area gives way to a more specific area of the same city. Sample
(`--from 1 --to 3 --status any --sample`): 3 rows, only `sheet1.xml` differs from the template, dropdowns intact, opens in
LibreOffice; the test addresses name no area, so column L is left for a manual pick as designed. A run with no new orders writes
nothing. Still to do in G1: the owner shows the sample to Speedaf (G-6).

**Multi-language plugin tried live (2026-12-17, owner-approved):** subscribed (free, plugin id `74b9de73-…`, renews monthly at
price 0), switched on, checked, then toggled **off** again so visitors do not see a half-translated store. While on: the
`sharp` header shows a globe button with **6 languages** (العربية, English, Français, Español, Italiano, Deutsch); choosing
English sets cookie `lang=en`, flips the page to LTR and switches only the platform's own strings («View All», form and cart
labels). Category names, section titles, product texts and our custom texts stay Arabic; the product API has no
per-language fields. **Route H confirmed:** the «redline» theme renders English for catalog and theme texts from
`store/theme/i18n/` + `product_theme_data`, offers only AR/EN, and the plugin is switched back on together with the theme
go-live (G8). Snapshots: store settings and active plugins before the change (local `/tmp`, not kept).

**G0 done (2026-12-17):** videos moved to `store/brand/assets/video/source/redline-01.mov … redline-12.mov` (gitignored); the
template is only in `store/operations/speedaf/template.xlsx` (the root copy was byte-identical and was removed).

