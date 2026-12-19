# Theme sync state (2026-12-19)

Two themes carry the same storefront work:

- **sharp + add-ons** (live): theme `sharp` plus `store/theme/custom-assets/` (`redline-custom.css` / `.js`), loaded from Header Code.
- **redline** (local only): `store/theme/redline-theme/src`. It goes live only after EasyOrders installs it
  ([theme-go-live.md](theme-go-live.md)). Its zip is `dist/redline-theme.zip` (rebuild: `python3 tools/build.py --zip`).

## Features

| Feature | sharp (live) | redline (local) |
|---|---|---|
| Order block without the inline form («اطلب الآن», «أضف للسلة») | Yes: product settings | Works with the same product settings |
| Sticky order bar, size popup, stock badge, cart button, phone check | Yes: `redline-custom.js` F1-F5 | Yes: `script.js` |
| Trust row and delivery line under the buy button | Yes: F6 | Yes: `script.js` |
| Fit line (180 cm / 78 kg / L, **not confirmed**) | Yes: F8, `FIT` in the script | Yes: theme settings `fit_height` / `fit_weight` / `fit_size` |
| Measurements table | Yes: F8 accordion «المقاسات» | Yes: `script.js` |
| Fabric chips and accordions | Yes: F6, F8 | Yes: theme sections |
| Videos on product pages | Yes: F11 | Added 2026-12-19: `script.js` `ensureVideos` |
| Homepage hero video | Yes: F10 | Yes: `rl-hero` |
| Fabric callouts, unboxing | Yes: F10 | Yes: `rl-fabric`, `rl-unboxing` |
| Hoodies lookbook video | Yes: F10 | Added 2026-12-19: `rl-lookbook` |
| Suits banner, homepage FAQ | Yes: Home Builder banner, F7 | Yes: `rl-suits`, `rl-faq` |
| Category tiles: real photos, second photo on hover | Yes: F12 + CSS | Added 2026-12-19: `sections/categories.liquid` |
| One winter grid (suits list hidden) | Yes: CSS only | Homepage sections are chosen in Home Builder |
| Light-grey photo backgrounds | Platform already does it | Yes |
| Transparent header over the hero, footer social icons | Platform already does it | Yes: `header.liquid`, `footer.liquid` |
| Footer in 3 columns, newsletter below | Yes: CSS | Own 4-column footer |
| One rotating announcement line on phones | Yes: F13 | Yes: `header.liquid` |
| Reduced motion | Yes: script and CSS | Yes |
| Arabic / English switch | **No** | Yes |
| Own templates: category header, thank-you page, cart drawer, cards, header, footer | **No** | Yes |

Gallery photo order was not changed. The shipping and exchange accordions on the live product page are the platform's own.

## What is remote now

- Header Code: the two `redline-custom` links (URLs in `store/theme/header-code.html` and `custom-assets/assets.yaml`).
- Product settings: inline order form off on the 5 products.

## What is local only

Everything in `store/theme/redline-theme/`, including the 2026-12-19 additions above. Nothing from it is on the store.
The additions passed the build, `i18n-check.py` and a JavaScript syntax check; they have **not** been previewed in a browser.

## When the redline theme is installed

1. Remove both `redline-custom` lines from Header Code (the theme has these features built in; keeping them would
   show duplicate blocks). Switching back to `sharp` means restoring them.
2. Keep the product settings (form off).
3. In Home Builder, add the `rl-*` sections and leave out the old `sharp` banners and product lists.

## Rollback of the live add-ons

Replace the two URLs in Header Code with an earlier pair (files under `https://files.easy-orders.net/`):

| State | CSS | JS |
|---|---|---|
| Before the 10 points | `1797215585897535267redline-custom.css` | `1797215590530232893redline-custom.js` |
| Points 1-4 | `1797676497541749533redline-custom.css` | `1797676498033345895redline-custom.js` |
| Points 1-6 | `1797677002645578923redline-custom.css` | `1797677003172512373redline-custom.js` |

The settings snapshot taken before the work is in `.dashboard-cache/ten-points-2026-12-19/` (gitignored).
