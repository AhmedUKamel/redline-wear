# Changelog

All notable changes to the RED Line store and this repository. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/):
`0.x` covers setup and catalog work, and each `1.x` minor version is one blueprint phase. The per-change detail,
with dates and verification notes, is in the change log at the end of [`AGENTS.md`](AGENTS.md).

## [1.7.0] - 2026-12-19

Product page and homepage redesign on the live `sharp` theme ([sync state](docs/theme-sync-state.md)).

### Added
- Fit line, sizes and fabric accordions, and muted videos on product pages.
- Homepage hero video, fabric callouts, hoodies lookbook video and unboxing section.
- Second photo on hover for the category tiles; one rotating announcement line on phones.
- In the `redline` theme (not live): product videos, lookbook video and tile hover photo.

### Changed
- Footer columns, tile shape, and one winter grid on the homepage.

### Removed
- The inline order form on the 5 product pages.

## [1.6.0] - 2026-12-14

Phase F: social links, fabric photos and storefront additions (WI-27 to WI-33).

### Added
- Instagram, TikTok and Facebook links in the footer.
- Fabric detail photos in the hoodie, sweatpants and hoodie tracksuit galleries.
- Fabric banner as the last homepage section.
- Fabric chips, a trust row and a delivery line on product pages.
- Homepage FAQ with 8 questions.

### Changed
- New styling for the homepage category tiles and section titles.

### Fixed
- Size charts and detail photos were cropped in the desktop gallery, and the phone photo counter covered part of them.

## [1.5.0] - 2026-12-10

Phase E: size charts (WI-23 to WI-26).

### Added
- A size-chart image in every product gallery, two for the tracksuits (`scripts/size-charts.sh`).

### Changed
- Size tables replaced with the owner's measurements. The size popup shows every table of a product.
- 3XL is now offered on the hoodie only. The other products run from M to 2XL.

### Removed
- The height column, the «لحد 3XL» hero wording and the badge on the tracksuits thumbnail.

## [1.4.1] - 2026-12-10

### Added
- `README.md`, `CHANGELOG.md`, `LICENSE` (MIT), `NOTICE` (brand assets reserved), `SECURITY.md`.
- gitleaks secret scanning on every push and pull request (`.github/workflows/secret-scan.yml`, `.gitleaks.toml`).
- `.gitattributes` and the Cairo font licence (`store/brand/assets/fonts/OFL.txt`).
- `docs/github-publishing-spec.md`: the publishing audit and steps.

### Changed
- Repository published at `github.com/AhmedUKamel/redline-wear`. The default branch is now `main`.

## [1.4.0] - 2026-12-10

### Added
- Custom «أضف للسلة» (add to cart) button on product pages, next to the one-page order form. It adds the selected
  colour, size and quantity once.
- Dark header on `/checkout`, where the white logo was nearly invisible.
- Category intro text styled as a card with a red accent line, at 14 px on mobile and 16 px on desktop.

### Fixed
- The cart drawer's «متابعة التسوق» link was white on white. It is now `#111111`.
- `melton-oversized-hoodie` description and «Skip Cart» setting restored after a dashboard save rewrote them.

## [1.3.0] - 2026-12-10

Blueprint phase D: owner updates (WI-20 to WI-22).

### Added
- Footer WhatsApp icon linking to the new store number.
- Free-shipping rule for orders of 1,500 EGP and above (an automatic discount), with an announcement-bar line.
- `scripts/mobile-menu-check.sh`: read-only mobile menu and header check on both domains.

### Changed
- Store phone changed to `+201129236728` in Store Info, the return policy and the exchange page.
- Shipping changed from free everywhere to a flat 100 EGP, free from 1,500 EGP. Verified with test orders (949 / 1,698 EGP).
- Mobile menu «Search» label changed to «بحث», and the ☰ tap area enlarged to 44×44 px.

### Fixed
- Mobile menu links and header icons were invisible (empty `hd_text` palette value). They are now white.

## [1.2.0] - 2026-12-10

Blueprint phase C: catalog (WI-11, WI-19).

### Added
- 3XL size on all 5 products (variants 116 → 145), with existing variant ids, prices and photos kept.
- Size tables with a height column and a 3XL row. Saving lines on the two tracksuits.

### Changed
- Fabric wording, English subtitles and buy-button text «اطلب الآن — الدفع عند الاستلام» on all products.
- Hero slides 2–3 mention sizes up to 3XL.
- Wide size tables shrink on phones so they fit the popup.

### Verified
- Final audit: 267 local-vs-live checks with 0 differences, and all 45 uploaded images matching.

## [1.1.0] - 2026-12-10

Blueprint phase B: homepage and product page (WI-07 to WI-10, WI-12).

### Added
- One-page cash-on-delivery order form on all 5 products.
- `redline-custom.js`: mobile sticky order bar, size-chart popup, stock badge, and Egyptian mobile-number check.
- Homepage sections: shop by category, tracksuit saving banner, «الأطقم الكاملة» carousel and «تشكيلة الشتاء» grid,
  plus the hidden `winter-collection` helper category.
- «الأكثر توفيرًا» badge on the tracksuits thumbnail (`category-thumbs.sh --badge`). New `scripts/home-banners.sh`.

### Verified
- Test order #1 placed from a phone, checked field by field, and cancelled.

## [1.0.0] - 2026-12-10

Blueprint phase A: quick fixes and policies (WI-01 to WI-06, WI-12 to WI-15).

### Added
- Hero slider with one slide per category, built from product photos (`scripts/hero-slides.sh`).
- Trust bar with 4 red icons and the first custom stylesheet, `redline-custom.css`.
- Shipping and exchange/return policy pages, linked from the footer. Store Info policies shown on every product page.
- Checkout fields (4 built-in plus 3 optional). Cash on delivery as the only payment method.

### Changed
- Buy and cart buttons are red (`#DC2626`). The announcement bar shows the inspection, COD and exchange lines.
- List subtitle changed from «الأكثر مبيعًا» to «تشكيلة الشتاء».

### Removed
- Footer payment logos, and the EasyOrders demo pages (`privacy-policy`, `terms-and-conditions`, which now return 410).

## [0.3.0] - 2026-12-09

### Added
- 5 products created via the API: hoodie tracksuit, sweatshirt tracksuit, hoodie, sweatshirt and wide-leg
  sweatpants (116 variants), with photos uploaded and verified.
- Category thumbnails built from real product photos (`scripts/category-thumbs.sh`).

### Fixed
- Size order and size-table headers after dashboard saves (full-object `PATCH`, bold first-row table format).

### Verified
- First full local-vs-live audit: everything matches.

## [0.2.0] - 2026-12-08

### Added
- Store Settings (Cairo font, logo, favicon), SEO title and description, and store email and phone.
- Theme baseline: Cairo everywhere, header logo, 31 Arabic labels. `scripts/live-settings.py`, `scripts/rendered-fonts.sh`.
- Category intro texts and thumbnails.

### Changed
- Categories renamed (`melton-tracksuits`, `melton-sweatpants`) and reordered: suits, hoodies, sweatpants.

## [0.1.0] - 2026-12-08

### Added
- Operations reference for Cloudflare and EasyOrders, with verified credentials, zone, DNS and API.
- Local-first `store/` configuration structure, `docs/easyorders-guide.md` and the sync rules.

### Changed
- Cloudflare **Always Use HTTPS** turned on.

[1.6.0]: https://github.com/AhmedUKamel/redline-wear/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/AhmedUKamel/redline-wear/compare/v1.4.1...v1.5.0
[1.4.1]: https://github.com/AhmedUKamel/redline-wear/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/AhmedUKamel/redline-wear/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/AhmedUKamel/redline-wear/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/AhmedUKamel/redline-wear/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/AhmedUKamel/redline-wear/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/AhmedUKamel/redline-wear/compare/v0.3.0...v1.0.0
[0.3.0]: https://github.com/AhmedUKamel/redline-wear/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/AhmedUKamel/redline-wear/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/AhmedUKamel/redline-wear/releases/tag/v0.1.0
