# EasyOrders: what you can configure (guide and catalog)

Dashboard: https://app.easy-orders.net/ . Routes below are appended to it (e.g. `https://app.easy-orders.net/#/main-settings`).
**Sync** column: `API` = I can push it through the Public API. `Dashboard` = no API exists, so it is applied by hand
(I prepare an exact checklist from the local file). **Local file** is relative to `store/`.

Sources (researched 2026-12-08): dashboard docs https://dashboard-docs.easy-orders.net/en/docs/intro ,
theme docs https://themes-docs.easy-orders.net/ (moved to https://developers-docs.easyorders.ai/themes/),
API docs https://public-api-docs.easy-orders.net/ .

## 1. Store identity and settings
| Area | Route | What you can set | Sync | Local file |
|---|---|---|---|---|
| Store Settings | `#/main-settings` | Store language, store name, main website address, custom domain, Top Header text (announcement bar), Website Color (Primary Color), Header Color (hidden when a custom theme is active; edit the theme palette instead), store logo, favicon (16x16), default shipping price (0 = free), font (default Almarai), currency, country, time zone, two toggles: disable auto-selection of shipping area / variant | Dashboard | `settings/general.yaml`, `brand/brand.yaml` |
| Store Info | `#/store-info` | Store email, phone, company address, shipping policy, COD policy (toggle, title, content), return policy (title, content) | Dashboard | `settings/store-info.yaml` |
| SEO | `#/seo-settings` | Main site title, meta description, logo, favicon | Dashboard | `settings/seo.yaml` |
| Social links | `#/social-links` | Facebook, Instagram, Twitter, LinkedIn, TikTok, YouTube (each with on/off) | Dashboard | `settings/social-links.yaml` |
| Store link | `#/store-link` | myeasyorders subdomain | Dashboard | `settings/general.yaml` |
| Payment methods | `#/payment-methods` | On/off: COD, Paymob, Kashier, Stripe, PayPal, PayTabs, Moyasar, Paylink, Tap, Tabby, Taager, MyFatoorah, Fawaterk, XPay, Ziina | Dashboard | `settings/payment-methods.yaml` |
| Checkout form | `#/checkout-fields` | Add Notes, Detailed Address, Alternative Phone, Email; per field: name, helper text, order, required | Dashboard | `settings/checkout-fields.yaml` |
| Thank-you page | `#/thanks-edit` | Texts, images, home button (text, visible), product display | Dashboard | `settings/thank-you-page.yaml` |
| Order notifications | `#/push-notification` | Per-device new-order alerts | Device only | `settings/notifications.yaml` |

## 2. Design (look and feel)
| Area | Route | What you can set | Sync | Local file |
|---|---|---|---|---|
| Themes | `#/themes` | Free: Luxify, Trend, Default, Brutal, Sphinx, Fastly. Paid ($49): Shine, Clear | Dashboard | `theme/theme.yaml` |
| Theme settings (in Home Builder) | `#/home-builder` | **Palette (22 colors):** header bg/text, announcement bg/text, footer bg/text, buy button bg/text/border, cart button bg/text/border, product name, price, sale price, body bg/text, input bg/text/border, checkout form bg, checkout heading. **Announcement bar:** lines + type simple/slider/marquee. **Header:** logo, links to categories/pages. **Footer:** logo, category column, pages column, social (adds Snapchat, WhatsApp), payment image | Dashboard | `theme/theme.yaml` |
| Homepage builder | `#/home-builder` | Image slider (desktop + mobile image, link), category grid, Product List formats 1/2/3 (title, category, bestsellers/newest), banners (image + link); add, remove, reorder | Dashboard | `home/home-builder.yaml`, `home/media/` |
| UI blocks | `#/ui-blocks` | HTML for Header, Footer, Product Gallery blocks; enable/disable each | Dashboard | `theme/ui-blocks/` |
| Header code | `#/header-code` | Custom HTML / `<script>` / `<style>` in `<head>` (not for GA/GTM) | Dashboard | `theme/header-code.html` |
| Upload design files | `#/upload-assets` | Upload CSS/JS, get hosted links | Dashboard | `theme/custom-assets/` |

**Fonts and text size:** the dashboard offers one store font picker only. Heading fonts, sizes and other
typography need custom CSS (upload via `#/upload-assets`, link from header code). Plan them in `theme/theme.yaml` `typography`.
**Custom themes** (this store uses `sharp`, `is_custom_theme: true`) set their own fonts in theme data (`font_family_primary/arabic/ui/alt/display`, `font_google_families`); the theme script replaces the Store Settings font, so the picker has no visible effect. Verified 2026-12-08 with `scripts/rendered-fonts.sh`.

## 3. Catalog
| Area | Route | What you can set | Sync | Local file |
|---|---|---|---|---|
| Categories | `#/categories` | Image, name, slug (SEO link), show in header, display priority, hidden, parent category, static HTML content above products | **API** (`/categories`) except static content | `catalog/categories/<slug>.yaml` |
| Products: basics | `#/products` | Name, slug, SKU, description (HTML, video embeds), main + extra images, price, sale price, cost, categories | **API** (`/products`) | `catalog/products/<slug>/` |
| Products: variations | product editor | Option groups (type dropdown / buttons / color) and auto-generated variants with own price, sale price, stock, SKU | **API** | `product.yaml` `variations` / `variants` |
| Products: stock | `#/products/create/6` | Quantity, per-variant quantity, stock tracking, disable when out of stock | **API** | `product.yaml` |
| Products: advanced | `#/products/create/4` | Hidden product, phantom stock (1-99), countdown (1-72 h), hide stock counter, free shipping, price for pixel, buy button text, reviews on/off, visitor counter | Mostly **API**; hidden, phantom stock, price pixel are Dashboard | `product.yaml` |
| Products: per-product pixel | `#/products/create/8` | Facebook / TikTok / Snapchat pixel IDs | Dashboard | `product.yaml` `pixels` |
| Products: camouflage | `#/products/create/7` | Show different product per visitor type (bots, FB, TikTok, Snap) | Dashboard | (not planned) |
| Products: affiliate link | `#/products/create/5` | Send orders to Taager and other networks | Dashboard | `operations/integrations.yaml` |
| Reviews | `#/reviews` | Add review (name, rating, comment), publish/unpublish | Dashboard | `reviews/reviews.yaml` |
| Facebook catalog | `#/products` | Export Facebook Catalog button | Dashboard | none |

## 4. Pages, shipping, marketing
| Area | Route | What you can set | Sync | Local file |
|---|---|---|---|---|
| Simple pages | `#/simple-pages` | Title, link, active, show in header (About, Privacy, Return, Shipping, Terms) | Dashboard | `pages/` |
| Shipping | `#/shipping` | Country, price per governorate, shipping-company integration | **API** (`PATCH /shipping`) for prices | `shipping/shipping.yaml` |
| Landing pages | `#/products/create/2` | Template, sections, texts, images, buttons per product | Dashboard | `marketing/landing-pages/` |
| Funnels | `#/funnels` | Template-based sales pages, cross-sell toggle, discounts, own link; custom HTML up to 80 KB | Dashboard | `marketing/funnels/` |
| Coupons (app) | `#/plugins` | Discount codes | Dashboard | `marketing/coupons.yaml` |
| Bundles / offers, upsell (app) | `#/plugins` | Quantity offers and cross-sell | Dashboard | `marketing/offers-bundles.yaml` |
| Pixels, Conversion API, GTM (apps) | `#/plugins` | Facebook, TikTok, Snapchat pixels; Meta/TikTok Conversion API; GTM | Dashboard | `marketing/pixels/pixels.yaml` |

**Free-shipping threshold: `#/shipping` has none (owner screenshots, 2026-12-10, dashboard v2.4.54).** Three tabs: Shipping
settings (enable toggle, currently **off**, and country), Shipping cities (price per city, needs the toggle on), Shipping Options
(customer-chosen methods: active, default, icon, name, description, price, position; no minimum order or quantity; the chosen
option's price replaces the city price). An option priced 0 is not a threshold: any customer could pick it.

**Threshold that works: Marketing Tools → Coupons → Add Discount → Free shipping** (live 2026-12-10). Automatic discount + minimum
order value; «Free shipping if shipping cost is less than» must be above the shipping price (0 = never applies). It does nothing
until **Activate Coupons for Your Store** is on, which also adds a discount-code box to the order form. The storefront computes it with
`POST api.easy-orders.net/api/v1/coupons/validate` (calculation only): headless checks must let that one POST through.

## 5. Operations
| Area | Route | What you can do | Sync | Local file |
|---|---|---|---|---|
| Orders | `#/orders` | View, change status, notes, print, export, filter | API (read one, create, status, notes) | not stored (live data) |
| Missed orders | `#/missed-orders` | Abandoned checkouts, follow up | Dashboard | not stored |
| Blocked phones | `#/blocked-phones` | Block numbers from ordering | Dashboard | `operations/blocked-phones.yaml` |
| Managers | `#/moderators` | Staff accounts + permissions | Dashboard | `operations/staff.yaml` (no passwords) |
| Public API / webhooks | Public API page | API keys, webhooks (order created, status update) | Dashboard | `operations/integrations.yaml` |
| Apps | `#/plugins` | Shopify, WooCommerce, Google Sheets, Taager, Easy Catalog, etc. | Dashboard | `operations/integrations.yaml` |
| Statistics | `#/` | Visits, orders, conversion, revenue, profit, top products | Read-only | none |
| Wallet | `#/top-up`, `#/transactions` | Balance; fee per order; top-up | Read-only | none |

## 6. Media: what EasyOrders accepts
- The API takes **image URLs only** (no upload endpoint). Images are uploaded through the dashboard, and the resulting URL is recorded in the local file.
- EasyOrders documents only the favicon size (16x16). Everything else follows our house standard in `store/brand/media-specs.yaml`.
- Video in product galleries: `.mp4` URL, or a YouTube iframe inside the description.

## 7. Order statuses (API values)
`pending`, `confirmed`, `pending_payment`, `paid`, `paid_failed`, `processing`, `waiting_for_pickup`, `in_delivery`,
`delivered`, `canceled`, `returning_from_delivery`, `request_refund`, `refund_in_progress`, `refunded`.

## 8. Order form on the product page (WI-09 step 1 finding, 2026-12-10)
**Answer: yes, but it is a platform setting per product, not a `sharp` theme setting.**

Checked (read-only): all live `theme_data` keys (50) and `appSettings`, the `sharp` theme script, the theme's product
templates (`gallery`, `details`, `description`, `breadcrumbs`), the rendered product page at 390 px (headless Chromium),
the storefront JS bundle, the theme docs (`developers-docs.easyorders.ai/themes/`) and the public API docs.

- The `sharp` theme has **no** inline-checkout option. Its templates only draw the name, price, gallery and description.
  The variant pickers, buy/cart buttons and any order form are rendered by the EasyOrders platform around them.
- Today the product page has one form (variants + «إتمام الطلب» + «أضف للسلة») and **no** name/phone/address fields.
- The platform product page reads these per-product flags (storefront bundle):
  - `is_one_page_checkout`: renders the checkout form (slots `above_checkout` / `below_checkout`) inside
    the product page; «إتمام الطلب» then scrolls to the form, and «أضف للسلة» is hidden. The code path is shared with
    custom themes (`is_custom_theme` only changes button layout), so it should render under `sharp`.
  - `is_skip_cart`: hides «أضف للسلة».
  - `is_fixed_bottom_buy`: platform fixed bottom buy bar (overlaps WI-10 F1; the theme has a `fixed-buy-button` section).
  - `is_checkout_before_description`, `show_landing_in_same_page` (+ `features` sections, incl. type
    `product_details_and_checkout_form`): the landing-page route (step 2b).
- `GET /products/:id` returns only `show_landing_in_same_page` and `is_checkout_before_description` (both `false`);
  `is_one_page_checkout` is neither returned nor documented, so it is set in the dashboard (product edit), not by API.
- **Proven 2026-12-10 (step 2a works).** Dashboard: Products → edit → Advanced Settings:
  «Purchase the product from the same page» (`is_one_page_checkout`), «Make checkout form before product description»
  (`is_checkout_before_description`, only clickable after the first one), «Skip Cart» (`is_skip_cart`), «Text written on the
  Buy Now button» (`buy_now_text`, which the form button uses; the English default «Click here to buy» shows if it is left as is).
  Tested on `melton-oversized-hoodie`: under `sharp`, the form renders right after the size buttons on both domains at 390 px,
  with the 4 required and 3 optional checkout fields, «شحن مجاني», and only Cairo loading.
- Known styling gaps (fixed by CSS in WI-10): the button above the form has no background, the form button text is black
- **Turned off on all 5 products, 2026-12-19** (owner request, shorter page): Public API full-object `PATCH /products/:id`
  (base `/api/v1/external-apps`, `Api-Key`) with `is_one_page_checkout`, `is_checkout_before_description` and `is_skip_cart`
  set to `false` works; no dashboard step is needed (`GET /products/:id` returns all three now, and may return `null` for the
  off ones). The page then shows «اطلب الآن» (goes to `/checkout`) and the native «أضف للسلة».
  instead of white, and the quantity counter appears twice (once outside the form, once inside as «عدد القطع»). Fixed 2026-12-10 in `redline-custom.css` (WI-10); the theme's own `!important` rules need `!important` + longer selectors to beat.

- **Tested 2026-12-10:** with the same-page form on, turning «Skip Cart» off does **not** bring «أضف للسلة» back (hoodie, both
  domains, 390 and 1440 px). Saving a product in the dashboard also rewrites its description in the editor (bullets become an
  `<ol>` that renders numbered over the text, right alignment lost), so change product settings by full-object API `PATCH`.

**Custom «أضف للسلة» on the product page: feasible** (checked 2026-12-10 with a simulated cart, nothing written to the store).
The storefront adds with `POST api.easy-orders.net/api/v1/cart-items/guest` `{product_id, variant_id, quantity, guest_id, metadata}`;
`guest_id` is in `localStorage["guest-id"].state.guestId`; product and variants are in the page's `__NEXT_DATA__` (match the selected
«اللون»/«المقاس»; check the slug, since the blob is not refreshed by client-side navigation). The cart counter updates only on a page
load, not on focus events. It is an undocumented storefront endpoint, and platform AddToCart tracking will not fire by itself.
A mixed cart (hoodie + sweatpants, 1,639) gets the free-shipping discount on `/checkout`.

## 9. Homepage sections and categories (WI-08 findings, 2026-12-10)
- The Home Builder section config is public: `GET https://api.easy-orders.net/api/v1/pages/home` (storefront, read-only).
  Types: `slider`, `banner`, `categories`, `products-list` (carousel), `products-grid`, `features-products`, `custom-home-section`.
- `banner` is drawn by the platform even with the `sharp` custom theme: full-width image, no crop, `mobile_image` at <= 425px,
  alt fixed to "banner", click navigates to the destination (no `<a>` in the DOM).
- Product sections (list, grid, featured) all need a category: there is no newest/bestsellers source. For a mixed list use a
  hidden helper category (`winter-collection`). The grid always shows «عرض الكل» to the category page.
- The categories section with "show all" sorts by `position` DESC; turn it off and select the categories to fix the order.
- Product page breadcrumb (`breadcrumbs_template`) shows the product's **last** category. The API orders a product's categories
  by category id, whatever order is sent and whatever the position. A second category can therefore replace the breadcrumb.
- `PATCH /categories/:id` (full object) also clears the category's product links; re-add the category on its products afterwards.
- `POST /categories` returns `hidden: null` even when `hidden: true` is sent; check the flag in the dashboard.

## 10. Languages, order export, video (checked 2026-12-16)
- **Store language:** one setting (`#/main-settings`, live `lang: ar`). The theme docs reference a **Multi-language plugin**:
  the theme's language control uses ids `header-lang-btn` / `header-lang-mobile`, class `lang-btn`, event `lang-click`, and
  stays hidden while the plugin is off. Its languages, per-language fields, direction handling and price are not documented
  (Phase G, WI-35).
- **Order export routes:** dashboard export (format undocumented), Google Sheets app, webhooks, Public API by order number
  (`GET /orders/short/:n`, sequential; an unused number returns 400), courier integration in `#/shipping` (couriers not
  named in the docs). Speedaf bulk template: data from row 3, dropdowns for goods type, open-package, area (519 districts)
  and delivery method.
- **Custom theme CLI:** `npm i -g easyorders`; `easyorders theme create|dev`; login by a token the owner approves at
  `#/approve-cli-token`; preview through a tunnel with `?load_theme=…` (only the previewing browser); upload as folder/zip.
  The platform keeps variant pickers, cart, checkout and the same-page order form.
