# RED Line — store operations

[![License: MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)
[![Brand: all rights reserved](https://img.shields.io/badge/brand-all%20rights%20reserved-red.svg)](NOTICE)
[![Live store](https://img.shields.io/badge/live-redline--wear.com-DC2626.svg)](https://redline-wear.com)
[![secret-scan](https://github.com/AhmedUKamel/redline-wear/actions/workflows/secret-scan.yml/badge.svg)](https://github.com/AhmedUKamel/redline-wear/actions/workflows/secret-scan.yml)

Operations repo for **RED Line** ([redline-wear.com](https://redline-wear.com)), an Egyptian apparel store:
storefront config as YAML, custom theme CSS/JS, Cloudflare DNS, EasyOrders REST API sync, headless-Chromium
checks and image pipelines, with a phased conversion-rate rollout.

## What this is

RED Line sells heavy melton tracksuits, hoodies and sweatpants across Egypt, paid cash on delivery, through an
Arabic (RTL) storefront. The store runs on the hosted [EasyOrders](https://easy-orders.net) platform and the domain
is on Cloudflare.

This repository is the store's **local source of truth**. Every setting, product, page, image and custom script is
written here first, synced to the live store, and then verified against it. Nothing changes on the live store
without a matching file and a commit here.

## Architecture

```mermaid
flowchart LR
  V[Visitor] -->|https://redline-wear.com| CF[Cloudflare<br/>proxied CNAME · Always HTTPS<br/>301 http/www → apex]
  CF --> EO[EasyOrders storefront<br/>sharp theme + custom CSS/JS]

  subgraph Repo[This repository]
    S[store/**/*.yaml<br/>settings · theme · catalog · pages]
    A[store/theme/custom-assets<br/>redline-custom.css / .js]
    M[scripts/*.sh<br/>image pipelines]
    C[scripts/*-check · live-settings.py<br/>read-only checks]
  end

  S -->|REST API: products, categories, shipping| EO
  S -->|dashboard checklist: everything else| EO
  A -->|uploaded, loaded from Header Code| EO
  M -->|webp exports| S
  C -->|GET only, writes blocked| CF
```

## Sync model

Every synced file carries a `_sync` block ([`store/_sync.example.yaml`](store/_sync.example.yaml)):

```yaml
_sync:
  method: api          # api | dashboard
  route: ""            # API path or dashboard route
  remote_id: ""        # EasyOrders id after creation
  status: draft        # draft → ready → synced → changed
  last_synced: ""      # YYYY-MM-DD
```

- **`api`** covers products, categories and shipping, the only areas EasyOrders exposes publicly. The payload is
  built from the file, reviewed, sent, and the returned id is recorded.
- **`dashboard`** covers Store Settings, SEO, theme, pages and Home Builder, which have no public API. The change is
  applied by hand from a route/field/value checklist.
- A file is marked `synced` only after the live store has been checked: `scripts/live-settings.py` for public
  settings, headless-Chromium checks for anything visual, and byte comparison for uploaded images and custom
  CSS/JS. Both the custom domain and the native EasyOrders URL are checked, because they cache separately.

[`docs/easyorders-guide.md`](docs/easyorders-guide.md) maps every configurable EasyOrders area to its route,
sync method and local file.

## Repository layout

| Path | Holds |
|---|---|
| `store/brand/` | Names, colours, fonts, logo, media size/format specs |
| `store/settings/` | General, store info and policies, SEO, payment methods, checkout fields |
| `store/theme/` | Theme palette, announcement bar, header/footer, Header Code, custom CSS/JS |
| `store/home/` | Ordered homepage sections, hero slides, banners, trust-bar icons |
| `store/catalog/` | Categories and products (`product.yaml`, `description.html`, images) |
| `store/pages/` | Policy pages (YAML + HTML) |
| `store/shipping/`, `store/marketing/` | Shipping price, free-shipping rule, coupons, pixels |
| `store/reviews/`, `store/operations/` | Reviews, staff, blocked phones, WhatsApp templates |
| `docs/` | Platform guide, blueprint analysis, decision log, implementation specs |
| `docs/reference/` | Source documents from the team (CRO blueprint) |
| `scripts/` | Read-only live checks and image pipelines |
| `reports/` | Arabic PDF progress and open-points reports for the team |
| `AGENTS.md` | Operating manual: rules, verified platform reference, dated change log |

## Tooling

| Script | Does | Mode | Needs |
|---|---|---|---|
| `scripts/live-settings.py` | Reads the live Store Settings and theme values from public storefront data | read-only | Python 3, PyYAML |
| `scripts/rendered-fonts.sh` | Reports the fonts the live store actually renders, plus a mobile screenshot | read-only | Chromium, Node |
| `scripts/mobile-menu-check.sh` | Checks the mobile menu and header on both domains (`LOCAL=1` previews local CSS/JS) | read-only | Chromium, Node |
| `scripts/category-thumbs.sh` | Builds category thumbnails (600×600 webp) as collages of product photos, with an optional badge | writes `store/` | ImageMagick 7, Chromium |
| `scripts/hero-slides.sh` | Builds homepage hero slides (1920×840 desktop, 900×1400 mobile) | writes `store/` | ImageMagick 7, Chromium |
| `scripts/home-banners.sh` | Builds homepage banners (1920×600, 900×850) | writes `store/` | ImageMagick 7, Chromium |

The image scripts render Arabic text in headless Chromium for correct shaping, using the Cairo fonts in
`store/brand/assets/fonts/`, and keep a full-resolution `*-master.png` next to each export.

## Getting started

Requirements: `curl`, `jq`, Python 3 with PyYAML, ImageMagick 7, Chromium, Node 22.

```bash
cp .env.example .env && chmod 600 .env      # fill in the Cloudflare and EasyOrders values
set -a && source .env && set +a

# Read-only health checks
curl -sL -o /dev/null -w '%{http_code}\n' https://redline-wear.com/                 # expect 200
curl -s  -o /dev/null -w '%{http_code} %{redirect_url}\n' http://redline-wear.com/   # expect 301 to https
curl -s "https://api.cloudflare.com/client/v4/accounts/$CF_ACCOUNT_ID/tokens/verify" \
  -H "Authorization: Bearer $CF_API_TOKEN" | jq .result.status                      # expect "active"
python3 -I scripts/live-settings.py
```

## Safety rules

- Secrets live only in `.env` (gitignored, mode 600) and are referenced as `$VARS`. They are never committed or logged.
- Reads are free. Every write to Cloudflare or EasyOrders is shown first and applied only after explicit approval.
- `POST /orders` is never retried, because a retry creates a duplicate order. The API limit is 40 requests per minute.
- The apex and `www` CNAMEs to EasyOrders are never touched, because changing them takes the store offline.

The full rules and the verified platform reference are in [`AGENTS.md`](AGENTS.md).

## Project history

| Release | Date | Summary |
|---|---|---|
| [v0.1.0](CHANGELOG.md#010---2026-12-08) | 2026-12-08 | Project setup, local-first `store/` structure, sync rules |
| [v0.2.0](CHANGELOG.md#020---2026-12-08) | 2026-12-08 | Store Settings, theme, SEO, categories |
| [v0.3.0](CHANGELOG.md#030---2026-12-09) | 2026-12-09 | 5 products via API, real-photo thumbnails, first full audit |
| [v1.0.0](CHANGELOG.md#100---2026-12-10) | 2026-12-10 | Blueprint phase A: quick wins, policies, checkout |
| [v1.1.0](CHANGELOG.md#110---2026-12-10) | 2026-12-10 | Phase B: one-page order form, custom JS/CSS, homepage |
| [v1.2.0](CHANGELOG.md#120---2026-12-10) | 2026-12-10 | Phase C: 3XL sizes, size tables, 267-check audit |
| [v1.3.0](CHANGELOG.md#130---2026-12-10) | 2026-12-10 | Phase D: phone and WhatsApp, mobile menu, shipping rules |
| [v1.4.0](CHANGELOG.md#140---2026-12-10) | 2026-12-10 | Custom add-to-cart, checkout and cart fixes |
| [v1.4.1](CHANGELOG.md#141---2026-12-10) | 2026-12-10 | Repository published |

The plan behind the phases:

- [`docs/blueprint-plan.md`](docs/blueprint-plan.md): how the CRO blueprint differs from the store.
- [`docs/spec-decisions.md`](docs/spec-decisions.md): owner decisions D1–D43.
- [`docs/implementation-specs.md`](docs/implementation-specs.md): work items WI-01–WI-22.

## Lessons learned (platform behaviour, verified)

- `PATCH /categories/:id` replaces the whole record. Omitted fields are wiped, and the category's product links
  are cleared.
- A product `PATCH` must be a full object built from a fresh `GET`. If a page stays stale afterwards, a
  no-change `PATCH` refreshes it.
- After a theme save, the custom domain can keep serving old values while the native URL is current. A Home
  Builder re-save fixes it, so always compare both URLs.
- Saving a product in the dashboard rewrites its description HTML. Size tables use a bold first row instead of
  `<thead>`, which survives the editor.
- Phone numbers inside Arabic text must use the local format without spaces. Otherwise the bidi algorithm
  reorders them.
- `HEAD` requests return 520 through Cloudflare, so health checks use `GET`.
- Read-only browser checks must block writes but still allow `OPTIONS`. Blocking CORS preflights hides parts of
  the page.

## License

The code, scripts, documentation and configuration are released under the [MIT License](LICENSE). The RED Line
name, logo, product photos and store copy are **not** covered by it: see [`NOTICE`](NOTICE).
