# AGENTS.md

Instructions for AI coding agents working in this directory. This file is the single source of
truth; `CLAUDE.md` only points here.

## Purpose
This directory holds everything needed to operate the **RED Line** online store:

- **Storefront:** hosted on the **EasyOrders** platform (easy-orders.net).
- **Domain:** `redline-wear.com`, on **Cloudflare** (DNS + proxy).
- **How they connect:** Cloudflare CNAME records point the domain at EasyOrders, so
  visiting https://redline-wear.com/ opens the EasyOrders store.

Any task about Cloudflare DNS/zone settings or the EasyOrders store (products, categories, orders,
shipping) is done from here.

## Rules (MUST follow)
1. **Scope:** all credentials and config for these platforms live **only in this directory**.
   Never copy them into global MCP servers, `~/.claude`, shell profiles, global env, or memory.
2. **Secrets** live only in `.env` (mode `600`, gitignored). Never print, echo, log, commit, or
   paste secret values; reference them as `$VARS`. `AGENTS.md` must never contain secrets.
3. **Read freely, confirm before writes.** Any create/update/delete on Cloudflare (DNS records,
   zone settings) or EasyOrders (products, categories, orders, shipping, webhooks) requires the
   user's explicit approval *for that specific change* first. Show what will change before asking.
4. Before changing a DNS record, record its current value (type/name/content/proxied) in the
   change log below so it can be reverted.
5. Never modify or delete the two apex/www CNAMEs to EasyOrders unless explicitly asked; doing so
   takes the store offline.
6. Respect the EasyOrders rate limit (40 req/min). Never retry `POST /orders`: retries create
   duplicate orders.
7. **Git:** never mention AI, agents, tools, or co-authors in git. No `Co-Authored-By` trailers, no
   "Generated with" lines, no AI names in commit messages, authors, tags, or branch names. Commits
   use the user's own git identity only.

## Layout
- `AGENTS.md`: this file (project instructions and reference).
- `CLAUDE.md`: pointer to `AGENTS.md` only.
- `.env`: secrets and IDs (local only, gitignored, chmod 600).
- `.env.example`: variable names without values.
- `private/`: the user's personal account notes (logins), gitignored, chmod 700/600. For the user only:
  agents must not read, print, or use it. Scripts and commands use `.env`.
- `.gitignore`: keeps `.env` and `private/` out of git. Remote: `github.com/AhmedUKamel/redline-wear` (public, branch `main`).
- `README.md`, `CHANGELOG.md` (one section per release tag), `LICENSE` (MIT, code and docs), `NOTICE` (brand assets reserved),
  `SECURITY.md`: public repository files. Each new phase gets a CHANGELOG section, an annotated `vX.Y.Z` tag and a GitHub release.
- `.github/workflows/secret-scan.yml` + `.gitleaks.toml`: gitleaks over the full history on every push. Run it locally before
  pushing: `gitleaks git --log-opts="--all" --redact .`
- `docs/github-publishing-spec.md`: the publishing audit and steps (2026-12-10).
- `docs/easyorders-guide.md`: catalog of everything configurable in EasyOrders (dashboard route, sync method, local file).
- `docs/reference/`: source documents from the team, read-only (e.g. `2026-11-30_store-blueprint-developer-checklist.pdf`, the CRO blueprint).
- `docs/theme-go-live.md`: steps and the support message for installing the «redline» theme.
- `docs/blueprint-plan.md`, `docs/spec-decisions.md`, `docs/implementation-specs.md`: blueprint vs. store differences, the owner's
  decisions (D1-D40), and the phased implementation spec (phases A/B/C, work items WI-01..WI-19). Work from the spec.
- `store/`: the local source of truth for the store's configuration and content (see below).
- `scripts/live-settings.py`: read-only check of the live Store Settings and theme values (public storefront data, no credentials).
- `reports/`: Arabic PDF reports for the team (`<YYYY-MM-DD_HHMM>_progress-report.pdf`, `<YYYY-MM-DD_HHMM>_open-points.pdf`), rendered from HTML with headless Chromium.
- `scripts/rendered-fonts.sh`: read-only headless-Chromium check of the fonts the live store actually renders, plus a mobile screenshot.
- `scripts/mobile-menu-check.sh`: read-only check of the mobile menu and header on both domains (`LOCAL=1` previews local CSS/JS).
- `scripts/category-thumbs.sh`: rebuilds the category thumbnails (600x600 webp + 1200 master) as collages of the real product photos.
- `scripts/size-charts.sh`: rebuilds the 3 size-chart images (1200x1200 webp) from `store/catalog/size-charts/size-charts.yaml`, the single source for the size tables.
- `scripts/fabric-media.sh`: rebuilds the fabric detail images (`store/catalog/fabric-details/images/`) and the fabric banner from the owner's photos in `store/brand/assets/fabric/source/`.
- `scripts/orders-to-speedaf.py`: fills the Speedaf bulk-waybill template (`store/operations/speedaf/template.xlsx`, gitignored) with orders read by number from the Public API (GET only); settings, assumed weights and the governorate → Speedaf city table in `store/operations/speedaf/speedaf.yaml`. Output and state in `exports/` (gitignored, customer data).
- `scripts/dashboard-pull.py`: read-only pull of dashboard-only settings via the dashboard private API (GET only, owner's login token); raw JSON in `.dashboard-cache/` (gitignored), prints a drift summary against `store/` (SEO, header code, social links, pages, home sections). Never writes to `store/`.
- `scripts/env.sh`: safe `.env` loader (`source scripts/env.sh`): reads values as text, prints nothing, strips a `Bearer ` prefix from `EASYORDERS_DASHBOARD_TOKEN`.
- `scripts/hero-slides.sh`: rebuilds the homepage hero slides (1920x840 desktop, 900x1400 mobile) from product photos via headless Chromium; Cairo font files in `store/brand/assets/fonts/`.
- `scripts/video-media.sh`: rebuilds the web video set (loops, gallery videos, posters, 4:5 model stills) from `store/brand/assets/video/videos.yaml` and the sources in `store/brand/assets/video/source/` (gitignored); ffmpeg + ImageMagick.
- `scripts/i18n-check.py`: offline check of `store/theme/i18n/` (same keys in ar/en, no empty values, no Arabic in English values, matching `{placeholders}`, catalog covers every product/category/page); run `python3 -I scripts/i18n-check.py` after editing any i18n file.

## Store configuration (`store/`): local first, then sync
All store configuration and content is written here first, then moved to EasyOrders. Layout:

| Path | Holds |
|---|---|
| `store/_sync.example.yaml` | The `_sync` block every synced file carries |
| `store/brand/` | `brand.yaml` (names, slogan, colors, fonts, logo refs), `media-specs.yaml` (sizes/formats), `assets/` (logo, favicon, social image; `video/web/` web video set with its uploaded URLs in `video/remote-urls.yaml`) |
| `store/settings/` | general, store-info, seo, social-links, payment-methods, checkout-fields, thank-you-page, notifications |
| `store/theme/` | `theme.yaml` (theme, 22-color palette, announcement bar, header, footer, typography), `header-code.html`, `ui-blocks/`, `custom-assets/` |
| `store/theme/i18n/` | `ar.yaml` + `en.yaml` (identical key trees: every theme/custom text in both languages) and `catalog.en.yaml` (English product, category, page and SEO texts for the «redline» theme; the Arabic synced files are not edited) |
| `store/theme/redline-theme/` | the own «redline» theme (phase G): `src/` (sections, style, script, schema), `tools/build.py` builds `theme/` (and `dist/redline-theme.zip` with `--zip`), `tools/shot.mjs` screenshots. Preview: `npm run dev` here (EasyOrders CLI `eo theme dev`, Cloudflare quick tunnel, link `?load_theme=…` works only while it runs). There is no theme upload in the dashboard API: installing a custom theme goes through EasyOrders. `.cli-tokens.json` (preview token) and build output are gitignored |
| `store/home/` | `home-builder.yaml` (ordered homepage sections) and `media/` (slider, banners) |
| `store/catalog/` | `categories/<slug>.yaml` + `images/`; `products/<slug>/` with `product.yaml`, `description.html`, `images/`; `size-charts/` (shared size data + chart images) |
| `store/pages/` | `<slug>.yaml` + `<slug>.html` per page |
| `store/shipping/` | `shipping.yaml` (price per governorate) |
| `store/marketing/` | coupons, offers/bundles, pixels, funnels, landing pages |
| `store/reviews/`, `store/operations/` | reviews; staff, blocked phones, integrations |

### Rules for `store/` (MUST follow)
1. **Local is the source of truth.** Never pull current values from EasyOrders into these files unless the
   user asks. A file's content comes only from what the user provides.
2. **Filling:** when the user provides information, write it to the matching file (use
   `docs/easyorders-guide.md` to find it), keep keys as defined, and set `_sync.status: ready` once complete.
   Don't invent values. Leave unknown fields empty (`""`, `null`, `[]`) and list what is still missing.
   **Open points:** when the user defers fields, list their keys in a top-level `_open: [...]` in that file
   (remove each key once filled). To list all open points: `grep -rn "^_open:" store`.
3. **New entities** start from a template: copy `catalog/categories/_template/category.yaml`,
   `catalog/products/_template/`, or `pages/_template/page.yaml`. The file or folder name equals the `slug`.
4. **Slugs:** English, lowercase, kebab-case, unique. Files reference each other by slug, never by EasyOrders id.
5. **Media:** check every file against `brand/media-specs.yaml` (size, ratio, format, max KB) before syncing;
   report anything out of spec. File names are English kebab-case. Images go in the entity's own `images/` or `media/` folder.
6. **Text:** names, descriptions and SEO texts respect the limits in `brand/media-specs.yaml` `text_limits`.
   Fields marked `local_only` are for planning and are never sent.
7. **Syncing** (a write, so top-level Rule 3 applies: show the diff, get approval per change):
   - `_sync.method: api` (products, categories, shipping): build the payload from the file, show it, send it
     after approval, then store the returned id in `_sync.remote_id`.
   - `_sync.method: dashboard` (everything else): give the user a step-by-step checklist (route, field, value)
     to apply in the dashboard, and mark it synced only after the user confirms.
   - Images: the API accepts URLs only. Upload through the dashboard, then record the URL (`remote_url` fields).
   - After a successful sync set `status: synced` and `last_synced: YYYY-MM-DD`. Editing a synced file sets `status: changed`.
   - **Verify dashboard syncs against the live store** before marking them synced: run
     `python3 -I scripts/live-settings.py` and compare every field it exposes with the local file. Fields it
     cannot see (country, time zone, currency code, main website address, custom domain) are marked
     `[not public]` in the file and are confirmed by the user. If a field differs, leave `status: ready` and report it.
   - **Font or visual changes** are also verified with `scripts/rendered-fonts.sh`: a saved setting is not proof
     the storefront shows it (the custom theme overrides the Store Settings font).
   - Store Settings, SEO, theme and pages have **no Public API endpoint** (probed 2026-12-08: `/store`, `/settings`,
     `/stores`, `/store-settings`, `/info`, `/me`, `/theme`, `/themes`, `/theme-settings`, `/home-builder`, `/ui-blocks` all
     return 404; the public docs list only products, categories, orders and shipping). Do not promise a Public API sync for them.
   - **Dashboard private API** (owner-approved 2026-12-16): `https://api.easy-orders.net/api/v1` with the owner's login token
     (`EASYORDERS_DASHBOARD_TOKEN` in `.env`, stored without the `Bearer ` prefix) may be used to **read** dashboard-only settings,
     through `python3 -I scripts/dashboard-pull.py` (GET only; drift report against `store/`). Every **write** through it still
     needs the owner's approval for that specific change, with the diff shown first. GET the full object and send back only the
     changed fields: `stores/settings` holds SEO, header code, store info and other settings together. The token has no refresh
     flow; after a logout copy it again (dashboard console: `JSON.parse(localStorage['user-accounts']).state.currentAccount.token`).
     Endpoints are in the EasyOrders reference section below.
8. **Secrets** (payment gateway keys, Conversion API tokens, webhook secrets, staff passwords) never go in `store/`.
   Store them in `.env` and reference the variable name (`*_env_var` fields).
9. **YAML** must stay valid: `python3 -c "import yaml,sys; yaml.safe_load(open(sys.argv[1]))" <file>`.
   Convert to JSON for API payloads with python3 + PyYAML, then `jq`.
10. **Commit** after each filled or synced batch, with a message that names the area (e.g. `store: add hoodie products`).
11. **Pulling from remote** happens only when the user asks for a field to match the live store. Read it with
    `scripts/live-settings.py`, write it to the file, and mark it with a comment `# from remote YYYY-MM-DD`.
12. **Assets:** keep a full-resolution `*-master.*` next to the exported sizes; only exported sizes are uploaded.
    Process images with ImageMagick (`magick`); Python PIL is not installed.

## Reference: verified values (2026-12-08)

### Domain / live site
| Item | Value |
|---|---|
| Domain | `redline-wear.com` (`www` redirects to apex) |
| Nameservers | `kristina.ns.cloudflare.com`, `piers.ns.cloudflare.com` |
| Live check | `https://redline-wear.com/` returns 200, title "RED Line", assets from `easy-orders.net` |
| Native store URL | `https://redline-wear-eg-sihaq.myeasyorders.com/` |
| Known quirk | `HEAD` requests return 520 via Cloudflare; `GET` works. Use `GET` for health checks. |

### Cloudflare
| Item | Value |
|---|---|
| Account ID | `7e8a7d8fb9d1ffdb981e7ed6dd3a53e5` (also `$CF_ACCOUNT_ID`) |
| Zone ID | `ac6208d616c21b31c60fca441c7773c1` (also `$CF_ZONE_ID`) |
| Plan | Free Website, status active |
| Auth | Scoped API token `$CF_API_TOKEN` (status active, no expiry). It can read/edit DNS and zone settings; it **cannot** read rulesets (redirect/page rules). |
| SSL/TLS mode | Full |
| Always Use HTTPS | On (enabled 2026-12-08) |

DNS records:
| Type | Name | Content | Proxy | TTL | Record ID |
|---|---|---|---|---|---|
| CNAME | `redline-wear.com` | `cname.easy-orders.net` | proxied | auto | `7f4283a97bc01dc118ed3fcd2e3e5cde` |
| CNAME | `www.redline-wear.com` | `cname.easy-orders.net` | proxied | auto | `3653fb3ddc4a5643a116486cb85d8796` |

Because the records are proxied, public DNS shows Cloudflare IPs (`104.21.63.36`, `172.67.169.113`)
rather than the CNAME target. Use the API to see real record content.

### EasyOrders
| Item | Value |
|---|---|
| API base | `https://api.easy-orders.net/api/v1/external-apps` |
| Auth header | `Api-Key: $EASYORDERS_API_KEY` |
| Key permissions | All: products, orders, categories (read/create/update/delete), shipping_areas |
| Store ID | `40ffb479-4dde-4c2a-9230-3d99b2d7a6b8` |
| Rate limit | 40 requests/minute; returns HTTP 429 "Limit exceeded" when exceeded |
| Docs | https://public-api-docs.easy-orders.net/ |

Endpoints:
- `GET /products`, `GET /products/:id`, `POST /products`, update product and stock (see docs)
- `GET /categories` (**no trailing slash**: `/categories/` returns 301), `GET /categories/:id`, `POST /categories`
- `PATCH /categories/:id` **replaces the whole record**: always send the full object (`name`, `slug`, `thumb`,
  `position`, `show_in_header`, `hidden`, `parent_id`). Omitted fields are wiped (verified 2026-12-08: a partial PATCH
  set `name` to null and `show_in_header` to false). `thumb` and `slug` are required (400 otherwise).
  Renaming a slug makes the old `/collections/<old-slug>` return 410, and the theme header keeps the old link until
  it is re-saved in the dashboard.
- A full `PATCH /categories/:id` also **clears the category's product links**: re-add the category on its products after it
  (verified 2026-12-10). A product's categories come back sorted by category id, not in the order sent; the theme
  breadcrumb shows the last one.
- Product `PATCH /products/:id` (full object): `GET /products/:id` returns every field to send back, including the dashboard
  Advanced Settings (`is_one_page_checkout`, `is_skip_cart`, `is_checkout_before_description`, `buy_now_text`, fake visitors/timer).
  Build the body from a fresh GET (drop `created_at`, `updated_at`, `parsed_categories`), keep existing variant ids, and add new
  variants without an id. If a product page still shows the old data a minute after a PATCH (EasyOrders page cache, both
  domains), send a no-change full PATCH built from the current live product: it refreshes the page at once (verified 2026-12-10).
  Never resend an old body that has id-less variants: it would add them twice.
- `GET /orders/:uuid`, `GET /orders/short/:short_id`, `POST /orders`. Status: `PATCH /orders/:uuid/status` body `{"status":"canceled"}`.
  Notes: `POST /order-notes` body `{"order_id","store_id","note","type":"private"|"public"}` (public notes are shown to the customer).
  An order returns `phone_alt`, `sa_national_address` (the Google Maps link field) and `note` (checkout notes), not listed in the docs.
  There is **no** "list all orders" endpoint.
- `PATCH /shipping` with body `{"is_active":true,"cities":"cairo:30,alexander:40"}`
- Query params: `filter=field||op||value` (eq, ne, gt, lt, gte, lte, $in, cont, isnull, notnull), `sort=field,DESC`, `limit`, `page`, `fields`, `join`
- Webhooks are created in the dashboard (Public API, then Webhooks). Events: order created, order status update. The secret arrives in a `secret` header.

Dashboard private API (read via `scripts/dashboard-pull.py`; writes need per-change approval, see store rule 7):
| Item | Value |
|---|---|
| API base | `https://api.easy-orders.net/api/v1` (some areas use other hosts: `apps.easy-orders.net/api/v1` shipping options, categories, ui-blocks; `p.easyorders.shop/api/v1` pixels; `payments.easy-orders.net/api/v1` payment methods) |
| Auth header | `Authorization: Bearer $EASYORDERS_DASHBOARD_TOKEN` (no cookies; the Public API key does not work here) |
| Read (verified 200, 2026-12-16) | `stores/settings`, `simple-pages`, `plugins/social-links`, `checkout-fields`, `pages/home` (ordered home sections), `coupons/settings`, `general-settings`, `users/me/store` |
| Write endpoints (from the dashboard code, untested) | `PATCH stores/settings`, `PATCH plugins/social-links`, `simple-pages[/:id]`, `POST upload` (multipart `file`), `PATCH checkout-fields/:id`, `PATCH coupons/settings` |
| Home Builder | edited on the storefront, not via this API: the dashboard calls `POST pages/storefront-update-token` and opens `<store>/home-builder?storefrontt=<token>` |

## Commands
Always load the secrets first, inside this directory:
```bash
cd /home/warriorduck/Work/ClaudeCode/RedLine && source scripts/env.sh   # never `source .env` directly: a value with a space (e.g. "Bearer …") runs as a command and prints it
```

Cloudflare:
```bash
CF="https://api.cloudflare.com/client/v4"; H="Authorization: Bearer $CF_API_TOKEN"
curl -s "$CF/accounts/$CF_ACCOUNT_ID/tokens/verify" -H "$H" | jq .result.status       # token check
curl -s "$CF/zones/$CF_ZONE_ID/dns_records?per_page=100" -H "$H" \
  | jq -r '.result[]|[.type,.name,.content,.proxied,.id]|@tsv'                          # list DNS
curl -s "$CF/zones/$CF_ZONE_ID/settings/ssl" -H "$H" | jq .result.value                # a zone setting
# WRITE (needs approval): create/update/delete a record
# curl -s -X POST  "$CF/zones/$CF_ZONE_ID/dns_records"     -H "$H" -H 'Content-Type: application/json' --data '{...}'
# curl -s -X PATCH "$CF/zones/$CF_ZONE_ID/dns_records/<id>" -H "$H" -H 'Content-Type: application/json' --data '{...}'
```

EasyOrders:
```bash
EO="https://api.easy-orders.net/api/v1/external-apps"; K="Api-Key: $EASYORDERS_API_KEY"
curl -s "$EO/products?fields=id,name,price,slug,hidden" -H "$K" | jq .
curl -s "$EO/categories" -H "$K" | jq '.[]|{id,name,slug}'
curl -s "$EO/orders/short/46" -H "$K" | jq .
```

Health check:
```bash
curl -sL -o /dev/null -w '%{http_code}\n' https://redline-wear.com/        # expect 200
curl -s  -o /dev/null -w '%{http_code} %{redirect_url}\n' http://redline-wear.com/   # expect 301 to https
```

`dig` is not installed. Use DNS over HTTPS instead:
`curl -s -H 'accept: application/dns-json' 'https://cloudflare-dns.com/dns-query?name=redline-wear.com&type=NS' | jq .Answer`

## Conventions
- Tools: `curl` + `jq`, plus `python3` + PyYAML to read the `store/` YAML files (no wrangler/flarectl needed).
- Keep this file's reference tables in sync after any approved change, and add a change-log entry.
- Rotating a credential: update `.env` only, then re-run the token/key checks above.

## Store details
<!-- To be filled with the store/brand details from the user. -->

## Change log
- 2026-12-08: Project set up. Verified Cloudflare token and zone, DNS records, and the EasyOrders
  API key. Enabled Cloudflare **Always Use HTTPS** (was off), with user approval.
- 2026-12-08: Added the empty `store/` configuration structure, `docs/easyorders-guide.md`, and the
  local-first sync rules. Nothing was synced to EasyOrders.
- 2026-12-08: Store Settings section filled locally (`store/settings/general.yaml`, brand name/colors/font/logo,
  theme Arabic font note). Logo and favicon assets added under `store/brand/assets/`. Added
  `scripts/live-settings.py` and the dashboard-verify / pull-from-remote rules. Dashboard apply pending (status `ready`).
- 2026-12-08: Store Settings applied in the dashboard and verified live (font Cairo, new logo and favicon,
  all public fields match). `settings/general.yaml` is `synced`.
- 2026-12-08: Theme section: recorded the live "sharp" custom theme as baseline in `store/theme/theme.yaml`
  (palette, announcement bar, header links, footer, 49 theme_data keys). Planned changes: Cairo for all theme
  fonts (the Store Settings font had no visible effect), new header logo, Arabic labels. Added
  `scripts/rendered-fonts.sh`. Dashboard apply pending (status `ready`).
- 2026-12-08: Theme fonts (Cairo everywhere) and header logo applied in the dashboard and verified live
  (`rendered-fonts.sh`: only Cairo loads). The 31 Arabic theme labels are still pending; `theme.yaml` stays `ready`.
- 2026-12-08: Theme labels checked: 15 applied, 4 applied with an extra leading space, 12 still English.
  Status per label recorded in `theme.yaml` (OK / FIX / PENDING); file stays `ready`.
- 2026-12-08: Theme section synced: all 31 Arabic labels applied, every theme value matches the live store,
  only Cairo renders. `theme.yaml` is `synced`.
- 2026-12-08: Store Info: email and phone applied in the dashboard (user-confirmed; not visible in public
  store data). Address and policies are open points (`_open`); `store-info.yaml` stays `draft`.
- 2026-12-08: SEO generated (title, meta description, keyword plan, per-category SEO suggestions), applied in the
  dashboard and verified live (title, description, og tags, logo, favicon match). `seo.yaml` is `synced`.
- 2026-12-08: Categories: renamed `full-melton-suits` -> `melton-tracksuits` (name أطقم ميلتون كاملة) and
  `melton-sweet-pants` -> `melton-sweatpants`, order 1 suits / 2 hoodies / 3 sweatpants, via API with user approval.
  A first partial PATCH wiped the sweatpants name and the header flag; repaired at once with full records, all three
  verified. New 600x600 thumbnails made locally (upload pending). Theme header links still point to the old slugs
  (dashboard fix pending, `theme.yaml` `changed`).
- 2026-12-08: Category header links re-saved in the dashboard (new slugs, order suits / hoodies / sweatpants, verified
  desktop + mobile; `theme.yaml` `synced`). Thumbnails for `melton-tracksuits` and `melton-hoodies` uploaded and
  verified pixel-identical (`synced`); `melton-sweatpants` thumbnail still pending.
- 2026-12-08: `melton-sweatpants` thumbnail uploaded and verified pixel-identical. All three categories `synced`.
- 2026-12-08: Category intro texts (static content) pasted in the dashboard and verified live on all three category pages. Categories `synced`; open point `thumb_real_photo` in each (swap in real photos when products are added).
- 2026-12-09: Product `melton-oversized-hoodie-tracksuit` created via API with user approval (id `dd8bc03d-7cbb-42d3-a587-345bbf2f6460`,
  6 colors x 4 sizes = 24 variants at 1299 EGP, no stock tracking, text size chart). `POST /products` requires `thumb`
  (400 "يجب وضع صورة للمنتج" without it), so the melton-tracksuits category image is the temporary thumb. Color props with
  hex `value` render as swatches; `variation_prop` maps by prop name. Photos uploaded in the dashboard and verified pixel-identical; product `synced`.
- 2026-12-09: Product `melton-crewneck-sweatshirt-tracksuit` created via API with user approval (id `b6e181e0-36ab-40cf-be6e-69ff2d936197`,
  4 colors x 4 sizes = 16 variants at 1249 EGP, category melton-tracksuits, temporary thumb = category image). `POST /products`
  returns the product wrapped in `data`. Photos uploaded in the dashboard and verified pixel-identical; product `synced`.
- 2026-12-09: Product `melton-oversized-hoodie` (hoodie only) created via API with user approval (id `4fd08846-5652-4af5-83a8-37fe08edb587`,
  8 colors x 4 sizes = 32 variants at 849 EGP, category melton-hoodies, new colours برجاندي and اوف وايت, temporary thumb =
  category image). Photos uploaded in the dashboard and verified byte-identical; product `synced`.
- 2026-12-09: Product `melton-crewneck-sweatshirt` (sweatshirt only) created via API with user approval (id `41d2cdd0-d763-4b4b-a323-e3a63fec2202`,
  5 colors x 4 sizes = 20 variants at 790 EGP, category melton-hoodies, temporary thumb = category image). The size buttons came back
  in the order L, XL, M, 2XL (API `position` is null); order fix and photo upload pending.
- 2026-12-09: `melton-crewneck-sweatshirt` photos uploaded in the dashboard and verified byte-identical. Size order fixed via a full-object
  `PATCH /products/:id` with user approval (body = all current fields, variation props and variants with their ids, sizes in order); the
  live order follows the props array order. Variant ids were kept, but the variation prop ids were recreated (variants link by name, so that is harmless). Saving a product in the dashboard rewrites the description
  through its editor and merges the size-table `<thead>` row into one cell (fix pending).
- 2026-12-09: Product `melton-wide-leg-sweatpants` created via API with user approval (id `e0411abc-2694-4785-af0c-8a1ce5c162ec`,
  6 colors x 4 sizes = 24 variants at 790 EGP, category melton-sweatpants, temporary thumb = category image). Colour and size order came
  back as sent. Photo upload pending.
- 2026-12-09: `melton-wide-leg-sweatpants` photos uploaded in the dashboard and verified byte-identical. The dashboard save merged the
  size-table header row into one cell again (same as the sweatshirt; fix pending).
- 2026-12-09: Size-table header fixed on `melton-wide-leg-sweatpants` and `melton-crewneck-sweatshirt` via full-object `PATCH /products/:id`
  with user approval: the header is now a first `<td><strong>` row instead of `<thead>`, which the dashboard editor keeps. Only the
  description changed (variant ids, prices, photos and option order verified unchanged). Both products `synced`.
  Use this table format for future products.
- 2026-12-09: New category thumbnails made locally from the real product photos (`scripts/category-thumbs.sh`, 600x600 webp):
  tracksuits = 3 full-body looks, hoodies = 2x2 grid of hoodies and sweatshirt, sweatpants = 3 leg shots. Closes `thumb_real_photo`.
  Old drawn-icon PNGs removed. Uploaded in the dashboard and verified byte-identical on the live category pages and
  `GET /categories/:id`; all three `synced`. Note: the list endpoint `GET /categories` kept returning the old thumbs
  (cached), so verify a single category by id or on its storefront page.
- 2026-12-09: Full local-vs-remote audit (Cloudflare, categories, products, 35 images, settings, SEO, theme). Fixed with user approval:
  size-table header merged into one cell on `melton-oversized-hoodie`, `melton-oversized-hoodie-tracksuit` and
  `melton-crewneck-sweatshirt-tracksuit` (bold first-row format, full-object `PATCH`), and the sweatshirt tracksuit size buttons
  (live XL, M, L, 2XL -> M, L, XL, 2XL); variant ids, prices and photos unchanged, verified via API and live. Local updated from remote:
  theme footer is enabled with the 3 category links; `general.yaml` `store_name` = SEO title (same backend field `title`, the SEO save
  overwrites it). The http redirect is 301, not 308. Re-audit: everything matches.
- 2026-12-09: Blueprint PDF analysed (moved to `docs/reference/`). Differences, 40 owner decisions and the phased implementation
  spec written under `docs/`. Approved policy texts filled in `settings/store-info.yaml` (only `company_address` open), WhatsApp
  templates added (`operations/whatsapp-templates.md`, manual mode). New open points: fabric banner photo (`home/home-builder.yaml`),
  Meta/TikTok pixels and CAPI (`marketing/pixels/pixels.yaml`). Nothing applied to the live store.
- 2026-12-09: Phase A1 (WI-05) hero slider: the 3 EasyOrders demo slides replaced by 2 slides built from product photos
  (`scripts/hero-slides.sh`, Cairo fonts stored locally). The `sharp` theme slider is a fixed 16:7 box on desktop (min-height
  420px) and 9:14 at <=768px with `object-fit: cover`, and the header overlays the top: the first upload (1920x700 / 800x1000)
  was cropped, so slides were re-exported at 1920x840 / 900x1400 (`media-specs.yaml` updated) and re-uploaded. Verified
  byte-identical, links correct, screenshots at 390/820/1440px. Live alt text is empty. Slider `synced`.
- 2026-12-09: Hero slider split into one slide per category (owner request): suits / hoodies (new images) / sweatpants (new
  slide), links to the 3 category pages. All 6 images verified byte-identical live; slider `synced`.
- 2026-12-10: Phase A2 (WI-06) trust bar: theme section `trust-promise` gets 4 red line icons (`store/home/media/trust/`, 96x96 png
  + svg masters), corrected texts (no «قطن 100%», spelling fixed) and accent `#DC2626`. Layout via the first custom stylesheet
  `store/theme/custom-assets/css/redline-custom.css` (uploaded, loaded from Header Code): 2x2 below 1024px, 1x4 above, side padding.
  Verified live: CSS byte-identical, icons pixel-identical (server re-encodes PNGs), texts exact, 390/820/1440px. The first section
  save stored the theme default accent `#C9A962`; re-saved. `home-builder.yaml` and `custom-assets/assets.yaml` `synced`.
- 2026-12-10: Phase A3 (WI-01) button colors: buy and add-to-cart buttons `#DC2626` bg/border, `#FFFFFF` text, brand accent
  `#DC2626`. Verified live (6 palette values, mobile product-page screenshot: red button, quantity box and «إتمام الطلب» readable).
  `theme.yaml` `synced`. The Store Settings Header Color (`secondary_color`, live `#000000`) is no longer in the dashboard when a
  custom theme is active, so the planned `#111111` was dropped; local files record `#000000` from remote (no visible effect,
  the theme `hd_bg` is `#111111`).
- 2026-12-10: Phase A4 (WI-02) announcement bar: the line promising an extra discount + free shipping removed; now 3 marquee
  lines (inspection before payment, cash on delivery, free exchange within 14 days). Verified live: `themeSettings` lines match
  `theme.yaml` exactly, rendered on mobile, and the bar switches to `position: fixed` on scroll so it stays visible. `theme.yaml` `synced`.
- 2026-12-10: Phase A5 (WI-03) header «الرئيسية» link: the theme header accepts only category/page links (no custom URL), so the
  spec fallback applies: header keeps the 3 category links, the logo links home. Nothing changed live; `theme.yaml` stays `synced`.
- 2026-12-10: Phase A6: footer payment logos hidden (WI-04, `show_payment_icons: false`; `payment_img` was already empty) and the
  list-products subtitle changed from «الأكثر مبيعًا» to «تشكيلة الشتاء» (WI-08 label fix). Verified live: all 50 theme_data keys
  match, palette/announcement/footer unchanged, no payment icons rendered on home or product page. `theme.yaml` `synced`.
- 2026-12-10: Phase A7 filled locally: checkout fields (WI-12, 4 built-in + 3 optional, email off), COD only (WI-13), shipping recorded
  free for all governorates (WI-14, matches live `shipping_cost` 0, `synced`, no API call). Checkout fields and payment methods are not in
  public store data: they stay `ready` until the user confirms them, and are checked on the B5 test order. Found during the check: `redline-wear.com`
  kept serving the pre-A6 theme values (payment logos visible in the footer, «الأكثر مبيعًا») while the native URL had the new ones
  (Cloudflare `DYNAMIC`, so the cache is on EasyOrders' side, per domain). A Home Builder re-save fixed it: 0 differences between the two URLs,
  no payment logos. After any theme save, compare the custom domain against the native URL, not just one of them.
- 2026-12-10: Phase A8 (WI-15) policy pages: the EasyOrders demo pages were reused. `shipping-policy` got the approved text, and
  `refund-policy` was renamed to `exchange-return-policy` (the old URL returns 410) with the approved text. Header off, footer on.
  The theme footer «روابط مهمة» column now links both pages. Verified on the custom domain and the native URL (page data, footer
  config, rendered links, 390px screenshots). The editor stores bullets as `<ol data-list="bullet">`, so the theme shows them
  numbered. Demo pages `privacy-policy` and `terms-and-conditions` are still live (owner decision pending). Store Info policies
  are not public: `store-info.yaml` waits for user confirmation. WI-16 was already done locally.
- 2026-12-10: A8 Store Info synced: the policies render as fold-out sections at the bottom of every product page (sharp theme), and a
  policy with an empty title is not shown (the shipping title was empty at first; now «سياسة الشحن»). All 3 verified on both domains.
  Company address left empty (owner decision). `store-info.yaml` `synced`, `_open` empty.
- 2026-12-10: A8 closed. The EasyOrders demo pages `privacy-policy` and `terms-and-conditions` were deleted in the dashboard (owner
  decision); both now return 410 on both domains. Setting them inactive first was not enough: an inactive page still opens and shows its full text.
- 2026-12-10: Phase A9: phase A verified end to end (read-only). Custom domain and native URL serve identical settings
  (197 keys, 0 differences). Local vs live: theme (palette, 50 theme_data keys, announcement, header/footer link order,
  theme files), Store Settings, SEO, header code and custom CSS (byte-identical) all match. Rendered at 390px and 1440px
  (home + product page): 3 hero slides with correct images and links, trust bar icons and texts, red buy/cart buttons,
  only Cairo loads, no payment logos, no «قطن» / «الأكثر مبيعًا» / demo text. Policy pages 200 and demo pages 410 on both
  domains; http and www redirect 301 to https apex. Still `ready` by design: `checkout-fields.yaml` and
  `payment-methods.yaml` (confirmed on the B5 test order). Phase A closed; next is phase B.
- 2026-12-10: Phase B1 (WI-09) order form on the product page: the `sharp` theme has no such option, but EasyOrders has a
  per-product Advanced Settings switch, «Purchase the product from the same page» (`is_one_page_checkout`, dashboard only,
  not returned by the API). The owner turned it on for `melton-oversized-hoodie`, with «Make checkout form before product
  description», «Skip Cart» and buy button text «اطلب الآن الدفع عند الاستلام». Verified at 390 px on both domains: the form
  shows below the sizes, with name, phone, governorate, address and the 3 optional fields, free shipping and only Cairo.
  CSS gaps are left for B2. Findings are in `docs/easyorders-guide.md` §8.
- 2026-12-10: WI-09 rolled out: the owner applied the same 4 Advanced Settings to the other 4 products. Verified at 390 px on both
  domains for all 5 products: the form follows the sizes, the fields and prices are correct, «أضف للسلة» is gone, and only Cairo
  loads. The end-to-end order check waits for the B5 test order. Next is B2 (WI-10 CSS/JS, including the 3 form styling gaps).
- 2026-12-10: Phase B2 (WI-10) product-page script and styles: new `custom-assets/js/redline-custom.js` (F1 mobile sticky order bar,
  F2 size-chart popup copied from the description table, F3 stock badge) and product-page rules in `redline-custom.css` (the 3 WI-09
  form gaps: red/white buy and form buttons, single quantity counter). Both re-uploaded (new URLs) and loaded from Header Code. The theme
  has its own `!important` button/flex rules, so overrides need `!important` and longer selectors. The bar hides while the form is
  on screen, while a field has focus, and whenever it would cover the buy button (so on a 390x844 screen it appears only after
  scrolling past the form). Verified on both domains: files byte-identical, all 5 products at 390 px (bar, popup closes 3 ways,
  badge, button colours, one counter), desktop (no bar, popup 560 px, badge), homepage untouched (trust bar 2/4 columns), only Cairo,
  no console errors. Phone-number validation is left for the B5 test order. `assets.yaml` `synced`.
- 2026-12-10: Phase B3 (WI-07) suits thumbnail badge: `scripts/category-thumbs.sh` got a `--badge` option (red `#DC2626` tag, white
  Cairo Bold, rendered by headless Chromium). The homepage tiles (`.ab-cat-tile`, `object-fit: cover`) show only the middle 41% of
  the image height at 1920px, so the tag sits at the top right of the always-visible area (top 31%, ~10% high), not in the
  real corner. Hoodies and sweatpants thumbnails unchanged. Uploaded in the dashboard; verified byte-identical via `GET /categories/:id`, on
  the category page and in the homepage tiles on both domains at 390 and 1440 px (the custom domain served the old thumb for about a
  minute after the save). `melton-tracksuits` `synced`.
- 2026-12-10: Phase B4 (WI-08) homepage sections 3-5 live: «تسوّق حسب القسم» (fixed selection suits / hoodies / sweatpants;
  "show all" sorted by position DESC), suits saving banner (new `scripts/home-banners.sh`, 1920x600 + 900x850, real prices
  1,639 -> 1,299 and 1,580 -> 1,249), «الأطقم الكاملة» carousel, «تشكيلة الشتاء» grid. Product sections need a category, so a
  hidden helper category `winter-collection` was created via API with user approval (id `82ba203c-e6ef-4b17-8e18-37e853921429`,
  own thumbnail uploaded in the dashboard) and added to the 3 single-piece products (full-object PATCH, each verified identical
  to its snapshot except categories). Not on the suits: the breadcrumb shows a product's last category and the API sorts
  categories by id, so a suit would read «تشكيلة الشتاء» (tried on the hoodie tracksuit, then removed; it matches its snapshot).
  A full category PATCH (position 4 -> 0) cleared its product links (re-added). Verified on both domains at 390 and 1440 px: section
  order, banner and thumbnail byte-identical, banner click, hero links, colour dots, grid 2 columns on mobile, no «الأكثر مبيعًا».
  Section 6 (fabric) stays an open point. `home-builder.yaml` and `winter-collection.yaml` `synced`.
- 2026-12-10: Phase B5 test order. Dry run first (headless Chromium, every write blocked): the form fields, COD and free shipping were correct, but
  EasyOrders only rejects phones under 11 characters (02/013 prefixes, 12 digits and Arabic digits passed), and Turnstile blocks headless
  submits. Added WI-12 F4 phone check to `redline-custom.js` (normalizes digits/spaces, requires `^01[0125][0-9]{8}$`, blocks submit with the
  spec error text). Re-uploaded and linked in Header Code; byte-identical and verified on both domains. The owner placed test order #1 on a
  phone (hoodie, 849 EGP, no shipping charge, `cod`, all 7 fields stored incl. maps link, alt phone, notes; no `/checkout` step). Cancelled via API
  with user approval (`canceled`, private note «test»). `checkout-fields.yaml`, `payment-methods.yaml`, `assets.yaml` `synced`. Next is B6.
- 2026-12-10: Phase B6: phase B verified end to end (read-only). Custom domain and native URL serve identical settings (197 keys,
  0 differences); http and www redirect 301 to https apex. Local vs live: theme (22 palette keys, 50 theme_data keys, announcement,
  header/footer config, theme files), Header Code and both custom files (CSS/JS byte-identical) match. API: 4 categories (position,
  header flag, hidden, thumbs) and 5 products (price, categories, variant counts) match local. Rendered on both domains at 390 and
  1440 px with every non-GET request blocked: home order hero (3 slides, links to the 3 categories) -> trust bar (4 icons) ->
  categories (suits / hoodies / sweatpants) -> suits saving banner -> «الأطقم الكاملة» -> «تشكيلة الشتاء» grid, all 12 home
  images match `home-builder.yaml`; on all 5 products the red «اطلب الآن الدفع عند الاستلام» button, stock badge, size popup
  (opens with the table, closes), sticky bar after scrolling past the form, free shipping, no «أضف للسلة»; only Cairo loads, no
  «قطن» / «الأكثر مبيعًا» / demo text. Policy pages 200, demo pages 410. The only console error («n») is thrown by the platform's
  minified code while the test tab leaves a page with its analytics POSTs blocked; a fresh page load has none. Phase B closed;
  next is phase C (C1 product PATCHes; C2 waits for open point I-4).
- 2026-12-10: Phase C1 (WI-11 + WI-19): all 5 products updated via full-object `PATCH /products/:id`, one user approval each: 3XL
  added as the last size (variants 32->40, 20->25, 24->30, 24->30, 16->20; old variant ids, prices, photos, categories and Advanced
  Settings unchanged), English subtitle first, saving line on the 2 suits (1,639 -> 1,299 / 1,580 -> 1,249), fabric bullet «خامة ميلتون
  تقيلة، مبطنة من جوه، ضد الوبر», size table with a height column and a 3XL row, `buy_now_text` «اطلب الآن — الدفع عند الاستلام» (matches
  the sticky bar). The sweatpants page stayed stale on both domains for 13 min; a no-change PATCH refreshed it. The suits' 7-column
  table overflowed the popup at 390 px: `redline-custom.css` shrinks 6+ column tables on phones (re-uploaded, Header Code updated,
  byte-identical). Verified via API and at 390 px on both domains (sizes M-3XL, texts, table, popup fits; desktop popup unchanged).
  No «قطن» in category intros. Local files `synced`; open points `size_guide_text` and `fabric` closed. Next: C2 waits for I-4.
- 2026-12-10: Hero sub-headline (WI-05 follow-up to WI-11): slides 2-3 rebuilt with `SIZES_3XL=1` («... ألوان كتير ومقاسات لحد 3XL»;
  the sweatpants line drops the fabric phrase, which stays on the trust bar and product pages). Slide 1 unchanged. The 4 images were
  uploaded in the Home Builder and verified byte-identical on both domains (the slider loads client-side: read it from a rendered
  page, not the HTML), links unchanged, checked at 390 and 1440 px. `home-builder.yaml` `synced`.
- 2026-12-10: Phase C4 final audit (read-only, every non-GET request blocked in the browser). Cloudflare: token active, the 2 apex/www
  CNAMEs unchanged, SSL Full, Always Use HTTPS on; http and www redirect 301 to https apex. Custom domain and native URL serve
  identical settings (197 keys, 0 differences). Local vs live, 267 checks, 0 differences: 4 categories (name, slug, position, header
  flag, hidden, thumb, intro text), 5 products (price, categories, thumb + images in order, Advanced Settings, buy text, colour/size
  props in order, 25-40 variants with prices, description HTML), Store Settings, SEO, theme (palette, announcement, header/footer
  links, 50 theme_data keys, theme files), Header Code, custom CSS/JS byte-identical. All 45 uploaded images match local
  (41 byte-identical, 4 trust PNGs pixel-identical after the server re-encode). Rendered on both domains at 390 and 1440 px: home
  (all 12 home images, trust texts) and all 5 products (red «اطلب الآن — الدفع عند الاستلام» button, sizes M-3XL, stock badge,
  7-field form, size popup with 3XL that fits and closes, sticky bar on mobile only); only Cairo loads; no «قطن» / «الأكثر مبيعًا» /
  «أضف للسلة» / demo text. Policy pages 200, demo pages and old slugs 410. Console error «n» appears only after leaving a page with
  blocked analytics POSTs; fresh loads have none. Still open: C2 pixels/CAPI (I-4), C3 reviews (first deliveries), fabric banner
  (I-3), social links, and the throttled-4G load-time measurement from the final acceptance list.
- 2026-12-10: Phase D specified (read-only checks, nothing changed live): WI-20 phone -> +201129236728 (old number in Store Info
  phone, the Store Info return policy and the `exchange-return-policy` page); WI-21 mobile menu: the drawer opens but palette
  `hd_text` is empty, so links are #0F0F0F on #111111 (same cause hides header icons after scrolling and desktop nav on product
  pages; fix `hd_text #FFFFFF`); WI-22 free shipping >= 1,500 EGP: no API threshold, blocked on zone prices and a dashboard
  investigation. Decisions D41-D43 in `docs/spec-decisions.md`.
- 2026-12-10: Phase D plan updated with the owner's answers: the new phone has WhatsApp; shipping becomes a flat 100 EGP, free for
  orders >= 1,500 EGP, announced in the announcement bar (D43 replaces D27/D30). Split into steps D1-D10; the price and the bar
  line go live only together with a working threshold (none in the API; dashboard investigation is step D6).
- 2026-12-10: Phase D step D5 approved in the plan: footer WhatsApp icon linking `wa.me/201129236728` (theme footer social).
- 2026-12-10: Phase D1 (WI-21 F1): palette `hd_text` set to `#FFFFFF` in the dashboard. Only that value changed in the public
  settings; custom domain and native URL identical. Verified on both domains at 390 and 1440 px (home + hoodie page, non-GET
  requests blocked): menu links, close × and header icons white, drawer opens and closes, desktop category links visible.
  `theme.yaml` `synced`. The drawer row still reads «Search» (D2).
- 2026-12-10: Phase D2 (WI-21 F2+F3): mobile-menu «Search» row now «بحث» (`redline-custom.js`), ☰ tap area 44x44 px with the icon
  unmoved (`redline-custom.css`). Both files re-uploaded and linked in Header Code; byte-identical on both domains. New read-only
  `scripts/mobile-menu-check.sh` (`LOCAL=1` previews local CSS/JS before upload) passes on both domains at 390 and 1440 px; re-run
  it after any theme save. Regression on all 5 products and home (buy button, badge, size popup, sticky bar, phone check, trust
  bar 2 columns, Cairo only) passed. `assets.yaml` `synced`. WI-21 closed.
- 2026-12-10: Phase D3 (WI-20): Store Info phone changed to +201129236728 (user-confirmed) and the return-policy contact line to
  `01129236728`. The first save used `+20 11 29236728`, which rendered backwards in Arabic (the invisible left-to-right mark is lost
  on copy), so write phone numbers in Arabic texts in the local format, without spaces. Verified on all 5 products on both domains.
  `store-info.yaml` `synced`. The `exchange-return-policy` page still has the old number (D4).
- 2026-12-10: Phase D4 (WI-20): the `exchange-return-policy` page contact bullet changed to `01129236728` (spec §WI-15 quote
  updated). Verified on both domains: page HTML has the new number and not the old one, all 5 bullets match local. Page `synced`.
  Next: D5 (footer WhatsApp icon).
- 2026-12-10: Phase D5 (WI-20): footer WhatsApp icon `https://wa.me/201129236728` added in the theme footer; the owner also set palette
  `ft_text` to `#FFFFFF` (was empty, same look). Verified: custom domain and native URL identical, palette / 50 theme_data keys /
  announcement match local, icon visible and white at 390 and 1440 px (home + product), opens in a new tab, only Cairo. The footer also
  shows the Store Info phone (new number) and email. `theme.yaml` `synced`. WI-20 closed. Next: D6 (find a free-shipping threshold).
  Headless checks that block writes must still allow `OPTIONS`: blocking CORS preflights hides the footer and homepage product
  sections.
- 2026-12-10: Phase D6+D7 (WI-22): `#/shipping` has no threshold; the native rule is an automatic free-shipping discount (Marketing
  Tools → Coupons, «شحن مجاني فوق 1500», min order 1,500). Owner created it, turned coupons on and set Default Shipping Cost 0 -> 100.
  Verified on both domains (hoodie page, 390 px): 1 piece 849 + 100 = 949, 2 pieces 1,698 with free shipping. Side effect: a
  discount-code box now shows on the order form (no codes exist). `general.yaml`, `shipping.yaml`, `coupons.yaml` `synced`.
  Next: D8 (announcement line), D9 (test orders).

- 2026-12-10: Phase D8 (WI-22): announcement line «🚚 شحن مجاني للطلبات فوق 1,500 ج.م» added, first of 4 (it was saved last at first,
  then moved). Verified on both domains: lines match `theme.yaml`, shown at 390 and 1440 px, theme otherwise unchanged. `theme.yaml`
  `synced`. Next: D9 (test orders 949 / 1,698), then D10.
- 2026-12-10: Phase D9: the owner placed test orders #2 (1 hoodie: 849 + 100 = 949) and #3 (2 hoodies: 1,698, shipping free, discount
  saved on the order). Both canceled via API with user approval, private note «test».
- 2026-12-10: Phase D10: phase D verified end to end (writes blocked except the `coupons/validate` calculation). Both domains at 390 and
  1440 px, home + 5 products, 24 views, 0 failures: 1 piece pays 100, 2 pieces ship free, buy button, stock badge, size popup, sticky
  bar, free-shipping announcement, footer WhatsApp link, new phone number, only Cairo. Mobile menu check passes, custom CSS/JS
  byte-identical, policy pages 200, http/www 301. The only console error is the known «n». Phase D closed. Open: hide the discount-code
  box (owner undecided), pixels/CAPI (I-4), reviews, fabric banner (I-3), social links, throttled-4G load-time measurement.
- 2026-12-10: Add-to-cart on product pages (owner request: both the form and «أضف للسلة»): the owner turned «Skip Cart» off on
  `melton-oversized-hoodie`; the button still does not show (the same-page form hides it). The dashboard save also rewrote the
  description (numbered list over the text, right alignment lost). Form, buy button, badge, size popup and sticky bar still work.
  Restore (description + Skip Cart on) pending approval; `product.yaml` `changed`.

- 2026-12-10: `melton-oversized-hoodie` restored via full-object `PATCH` with user approval: description back to the local file,
  «Skip Cart» on. Variant ids, prices, option order, photos and categories unchanged. All 5 products match local (price, texts,
  Advanced Settings, description) and the 24-view check on both domains passed. `product.yaml` `synced`. Open: «أضف للسلة» on product
  pages needs a custom button (not built; feasibility to check).
- 2026-12-10: Checked (simulated cart, no writes) that a custom «أضف للسلة» on product pages is feasible, and that a mixed cart ships
  free on `/checkout` (details in `docs/easyorders-guide.md` §8). Seen on the way: the white logo is nearly invisible on `/checkout`.
  Not built yet.
- 2026-12-10: Built F5 «أضف للسلة» for product pages (`redline-custom.js` + `.css`) and a dark `/checkout` header (the logo is white).
  Previewed locally with a simulated cart: all 5 products add the selected colour, size and quantity once, failure message, count
  after «كمّل تسوّق», in-app navigation, mixed cart 1,639 free shipping; mobile menu check and 24-view regression pass (the old
  "no «أضف للسلة»" rule no longer applies). Upload pending; `assets.yaml` `ready`.
- 2026-12-10: Add-to-cart button and dark checkout header live: the owner uploaded both files and updated Header Code. Both domains load
  the new files (byte-identical). Verified with a simulated cart (nothing written to the store): all 5 products add the selected colour,
  size and quantity once, failure message, cart count after «كمّل تسوّق», mixed cart 1,639 with free shipping on `/checkout`; mobile
  menu check and 24-view regression pass. `assets.yaml` `synced`. Open: one real cart test by the owner on a phone.
- 2026-12-10: Cart drawer «متابعة التسوق» was invisible: the platform colors it with the Website Color (`#FFFFFF`) on a white
  drawer. Fixed in `redline-custom.css` (`#111111`), previewed with a simulated cart. Upload pending; `assets.yaml` `ready`.
- 2026-12-10: Cart color fix live: the owner uploaded the CSS and updated Header Code. Byte-identical on both domains, and
  «متابعة التسوق» renders `#111111` in the cart drawer (simulated cart, 390 px). `assets.yaml` `synced`.
- 2026-12-10: Category intro (static content) was shown as grey 12px text against the header and screen edge. `redline-custom.css` now
  styles it (`main.collection_container > .ql-editor`) as a light card with a red accent line, 14/16 px dark text, spaced from header
  and title. Previewed locally on the category pages at 390 and 1440 px; mobile menu check passes. Upload pending; `assets.yaml` `ready`.
- 2026-12-10: Category intro card live: the owner uploaded the CSS and updated Header Code. Byte-identical on both domains; all 3
  category pages render the card (14 px mobile / 16 px desktop, `#333333`) at 390 and 1440 px on both domains; mobile menu check
  passes. `assets.yaml` `synced`.
- 2026-12-10: Repository published as `github.com/AhmedUKamel/redline-wear` (public). Full-history secret audit passed (gitleaks
  0 findings; `.env` and `private/` never tracked). One commit message reworded, file contents unchanged; branch renamed to `main`.
  Added README, CHANGELOG, LICENSE, NOTICE, SECURITY, secret-scan workflow, Cairo OFL; tags v0.1.0-v1.4.1 with releases.
- 2026-12-10: Phase E specified (size charts, nothing changed live): owner charts replace the generated size data, hoodie M-3XL and
  the other 4 products M-2XL, height column dropped, one size-chart image per piece (suits get 2) built by the new
  `scripts/size-charts.sh` from `store/catalog/size-charts/size-charts.yaml` (images approved by the owner), size popup to show
  both suit tables, hero slides 2-3 without «لحد 3XL», suits thumbnail badge removed. Decisions D44-D49; open point E-1
  (crewneck M/L weights overlap).
- 2026-12-10: Phase E2+E3: the 3 size-chart images uploaded via `#/upload-assets` (not on a product, so no description rewrite),
  byte-identical, URLs in `size-charts.yaml`. Popup CSS/JS (WI-24, every size table with its caption) uploaded and Header Code updated:
  byte-identical on both domains, mobile menu check passes. Until E5 the suits' old 7-column table scrolls sideways in the popup on phones.
- 2026-12-10: Phase E4 pilot: `melton-crewneck-sweatshirt` full-object PATCH with user approval: 3XL option and its 5 variants left
  out of the body and the API deleted them (25 -> 20 variants, the 20 old ids kept), crewneck chart appended to `images`, new size
  table. Verified via API (every other field identical to the pre-PATCH GET) and live on both domains at 390 and 1440 px (sizes M-2XL,
  chart last of 6 gallery images, 4-column table, popup fits). `product.yaml` `synced`. Removing variants by omission works.
- 2026-12-10: Phase E5: the other 4 products updated via full-object PATCH with user approval: hoodie keeps M-3XL (40 variants), sweatpants
  30->24, hoodie tracksuit 30->24, crewneck tracksuit 20->16 (3XL dropped, old ids kept); chart images appended (suits get 2), size
  tables from `size-charts.yaml` (suits: top + pants table). Verified via API (colours, prices, images, description, all other fields)
  and live on both domains at 390 and 1440 px (sizes, chart images, tables, popup with 2 tables on the suits that fits). No page-cache delay.
- 2026-12-10: Phase E6+E7: hero slides 2-3 (no «لحد 3XL») and the suits thumbnail without the badge uploaded by the owner. All 6 slide images
  and the thumbnail byte-identical on both domains (rendered homepage at 390/1440 px; thumbnail also via `GET /categories/:id`), the
  category keeps its 2 products. Found: slide 3 now links to `/collections/winter-collection` instead of `melton-sweatpants` (fix pending,
  `home-builder.yaml` `changed`). `melton-tracksuits.yaml` `synced`.
- 2026-12-10: Phase E8: phase E verified end to end (read-only, writes blocked except CORS preflights). Both domains serve identical settings;
  http/www 301 to https apex. Rendered at 390 and 1440 px on both domains: hero slides with the new images and links suits / hoodies /
  sweatpants, suits thumbnail without badge in the homepage tiles; all 5 products: sizes (hoodie M-3XL, others M-2XL), chart image(s) in
  the gallery, 4-column table(s) (2 on the suits), popup with every table that fits, stock badge; mobile menu check passes. The only
  console error is the known «n». `home-builder.yaml` `synced`. Phase E closed; open point E-1 (crewneck M/L weights overlap).
- 2026-12-14: Phase F specified (nothing changed live): owner social links (Instagram, TikTok, Facebook share link) written to
  `settings/social-links.yaml` (`ready`, open F-1: Facebook page URL) and the theme footer social list (`theme.yaml` `changed`);
  18 owner fabric photos (light grey hoodie + sweatpants, still in the repo root, untracked) planned as product-gallery detail
  images and the homepage fabric banner (closes I-3 when live); ideas from dxlr-eg.com, devotee-eg.com and mavin-wear.com
  (product-page fabric chips, trust row and delivery line, homepage FAQ, category-tile styling). WI-27..WI-33, steps F1-F8,
  decisions D50-D58 (mostly proposed), open points F-1 and F-2.
- 2026-12-14: Phase F steps F1-F2: fabric detail images and banner built locally (owner approved; not uploaded yet). Social links
  saved by the owner in `#/social-links` (user-confirmed, not public data) and the theme footer. Verified on both domains at 390
  and 1440 px (home + hoodie page, non-GET requests blocked): Instagram, TikTok, Facebook, WhatsApp, white, open in a new tab;
  theme otherwise unchanged. `social-links.yaml` and `theme.yaml` `synced`; open point F-1 (Facebook page URL).
- 2026-12-14: Phase F step F3: the 5 fabric detail images uploaded by the owner via `#/upload-assets`, byte-identical; URLs in
  `store/catalog/fabric-details/fabric-details.yaml`.
- 2026-12-14: Phase F step F4 (WI-30 pilot): `melton-oversized-hoodie` full-object PATCH with user approval: 2 fabric detail images
  added before the size chart (gallery positions 9-10 of 11). Variant ids kept, everything else unchanged apart from the recreated
  option ids; verified via API and on both domains at 390 and 1440 px. Found: the phone photo counter covers part of the new labels, and
  the desktop 2:3 grid crops the sides of the square images (also the size chart, since phase E). CSS fix previewed, not uploaded.
- 2026-12-14: Gallery display fix added to `redline-custom.css` (detail images and size charts whole on desktop, photo counter hidden on
  them on phones; rules list the 8 image ids, so a re-uploaded image needs its new id there). Previewed on the hoodie and the hoodie
  tracksuit at 390 and 1440 px; upload pending, `assets.yaml` `ready`.
- 2026-12-14: Gallery fix live: the owner uploaded the CSS and updated Header Code. Byte-identical on both domains; all 5 products at
  390 and 1440 px show detail images and size charts whole (colour photos unchanged), phone counter hidden on them. `assets.yaml` `synced`.
- 2026-12-14: F-2 answered by the owner: the crewneck sweatshirt's fabric differs from the hoodie's, so it gets no fabric image (D2c unused).
- 2026-12-14: Phase F step F5 (WI-30), `melton-wide-leg-sweatpants`: full-object PATCH with user approval: 2 fabric detail images
  added before the size chart (9 photos). Variant ids kept, everything else unchanged apart from the recreated option ids;
  verified via API and on both domains at 390 and 1440 px. `product.yaml` `synced`. Left: the 2 tracksuits.
- 2026-12-14: Phase F step F5, `melton-oversized-hoodie-tracksuit`: full-object PATCH with user approval: 3 fabric detail images
  added before the size charts (11 photos). Variant ids kept, everything else unchanged apart from the recreated option ids;
  verified via API and on both domains at 390 and 1440 px. `product.yaml` `synced`. Left: the crewneck tracksuit.
- 2026-12-14: Owner decision: `melton-crewneck-sweatshirt-tracksuit` gets no fabric image either (no crewneck photos); nothing
  changed on it. WI-30 closed: detail images are on the hoodie, sweatpants and hoodie tracksuit. Next is F6 (fabric banner).
- 2026-12-14: Phase F step F6 (WI-29): the owner added the fabric banner as the last homepage section (after «تشكيلة الشتاء»).
  Verified on both domains at 390 and 1440 px (writes blocked): desktop and mobile images byte-identical, click opens
  `/collections/melton-hoodies`, section order unchanged. `home-builder.yaml` `synced`; open point I-3 closed. Next is F7.
- 2026-12-14: Owner: size charts stay as they are (E-1 closed). Facebook share link resolved by its redirect to the page address
  `https://www.facebook.com/profile.php?id=61596120346991` (local only; `social-links.yaml` and `theme.yaml` `changed` until
  applied in the dashboard; F-1 closed). Crewneck lining unconfirmed, skipped for now (F-3); page texts unchanged.
- 2026-12-14: Facebook page address applied by the owner (`#/social-links` user-confirmed; footer verified on both domains at 390 and
  1440 px, writes blocked). `social-links.yaml` and `theme.yaml` `synced`. WI-27 done.
- 2026-12-14: Phase F step F7 built (WI-31..33): fabric chips, trust row and delivery line on product pages, homepage FAQ, category-tile
  and section-title styling. Previewed with the local files on both domains at 390 and 1440 px (home + 5 products, mobile menu check)
  with writes blocked. Delivery line is static (the governorate field is free text). Upload pending; `assets.yaml` `ready`.
- 2026-12-14: Phase F step F7 live: the owner uploaded both files and updated Header Code. Both domains load the new files
  (byte-identical). Live at 390 and 1440 px (writes blocked): home + 5 products pass, mobile menu check passes, only Cairo.
  `assets.yaml` `synced`. Left: F8.
- 2026-12-14: Phase F step F8: phase F verified end to end (read-only, writes blocked). Both domains serve identical settings; http and
  www redirect 301; policy pages 200, demo pages 410. Catalog via API: 141 checks, 0 differences. Uploaded images match local (logos,
  favicon, slider, trust icons, banners, size charts, fabric details), Header Code loads the current CSS/JS, palette and theme_data
  match. Home + 5 products at 390 and 1440 px pass, mobile menu check passes. One difference: the live footer social order is
  Instagram, Facebook, TikTok, WhatsApp; local has TikTok before Facebook (owner to choose, `theme.yaml` `ready`). Phase F closed.
- 2026-12-16: Phase G specified (nothing changed live): Arabic/English website, own premium custom theme «redline» (sharp kept as
  rollback), the 12 videos from the 2026-12-14 shoot (cut list, web loops, model stills, hosting), and order export to the
  owner's Speedaf bulk-waybill template via the Public API by order number (no real orders yet; #1-#3 are tests). WI-34..WI-42,
  steps G0-G9, decisions D59-D70 (proposed), open points G-1..G-9. Videos and the template are still in the repo root, untracked.
- 2026-12-16: Phase G round 2 (nothing changed live). Owner: own theme «redline» (G-9, D62 confirmed); people in videos 2–4 may
  be used; weights, Speedaf insured value and model measurements assumed and kept open (G-5, G-6, G-8). Read-only dashboard check
  with the owner's login token (GET only, owner-approved exception to the private-API rule, see the dashboard automation work):
  Multi-language plugin exists and is free, not active; **Speedaf is a built-in courier integration** in `#/shipping` (needs 4 API
  values from Speedaf), so it becomes the target route (D72). Reference stores re-reviewed as the bar for the new theme (D74).
  Step G1: `scripts/orders-to-speedaf.py` + `store/operations/speedaf/speedaf.yaml`; template copied to
  `store/operations/speedaf/template.xlsx` (gitignored; the original is still in the repo root); sample from test orders #1–#3
  opens in LibreOffice with headers, values and dropdowns intact; area matching checked on 10 sample addresses. Decisions D71–D74.
- 2026-12-16: Added `scripts/env.sh` and switched the Commands section to it: `source .env` broke on the dashboard token's
  `Bearer ` prefix and printed the value. The owner keeps the current token (no rotation).
- 2026-12-16: Dashboard private API allowed for reads (owner approval): store rule 7 updated, endpoint table added to the
  EasyOrders reference, new `scripts/dashboard-pull.py` (GET only, refuses other methods and hosts, 40 req/min, raw JSON in the
  gitignored `.dashboard-cache/`). First run: 7 GETs, 0 differences (SEO, header code, social links, both pages, home section order,
  slider/banner images, product-section titles). Writes through it still need the owner's approval per change.
- 2026-12-17: Phase G overnight (owner approval for the night): Multi-language plugin subscribed, inspected, then switched off
  (translates platform strings only; route H confirmed). Steps G0, G3, G4 done. The 65 web video files (loops, gallery videos,
  posters, stills) uploaded via dashboard `POST upload` (new files only, nothing on the live store uses them yet); URLs in
  `store/brand/assets/video/remote-urls.yaml`. Theme «redline» built (step G5, round 2) and shown through an `eo theme dev`
  preview link; the live store still runs `sharp`. Not activated.
- 2026-12-17: Owner request: both tracksuits added to the hidden `winter-collection` category via full-object `PATCH /products/:id`
  (snapshots first; variant ids, prices, images and every other field unchanged apart from the recreated option ids). The live `sharp`
  breadcrumb on the tracksuit pages now reads «تشكيلة الشتاء» (known: it shows the last category by id); the «redline» theme skips
  hidden categories. Theme round 4 (preview only): single desktop hero from a 1920-wide landscape encode, light-grey photos on all tiles
  and cards, home shows only the winter grid with 5 products. Removing the full-sets list from the live Home Builder is still open.

- 2026-12-17: English copies of the 2 homepage image banners (suits saving, fabric): `scripts/home-banners.sh` and
  `scripts/fabric-media.sh` take `BANNER_LANG=en` (LTR layout, `*-en` outputs). The 4 images were uploaded via dashboard `POST upload`
  (new files only; URLs as `*_en` in `home-builder.yaml`). The «redline» theme no longer hides the banners in English: `script.js`
  swaps each banner's desktop and mobile image for its English copy and back on a language switch. Preview only; the live store is unchanged.
- 2026-12-17: «redline» theme `src/config.json`: the header links, footer categories and pages still held the CLI placeholders
  (`ADD_CATEGORY_ID_HERE`), so the preview's mobile menu and desktop nav had no categories. Now the 3 category ids, the 2 policy
  page ids and the WhatsApp link, matching `theme.yaml`. After install the dashboard theme settings supply these lists.
- 2026-12-19: Owner request: inline order form removed from all 5 product pages (it made the page long). Full-object Public API
  `PATCH /products/:id` with `is_one_page_checkout`, `is_checkout_before_description`, `is_skip_cart` = false; `buy_now_text` kept.
  Snapshots in `.dashboard-cache/products-before-form-off-2026-12-19/`; variant ids and all other fields unchanged apart from the
  recreated option ids. Verified at 390 px on both domains: no form, «اطلب الآن» + native «أضف للسلة», buy goes to `/checkout`
  (cart POST faked in the browser, nothing written). Side effect: the WI-31 trust row and delivery line are anchored to the form
  button in `redline-custom.js`, so they no longer show (chips, size popup, stock badge still do).
- 2026-12-19: Owner request: 10 design points applied to the live `sharp` theme. Uploaded new `redline-custom.css` / `.js`
  (dashboard `POST upload`, new files each time) and changed only `header_code` in `stores/settings`, in 3 batches, each
  verified at 390 and 1440 px on both domains. Previous URLs and the rollback table: `docs/theme-sync-state.md`; snapshot in
  `.dashboard-cache/ten-points-2026-12-19/`. API note: `PATCH stores/settings` with `header_code` alone returns 400 and saves
  nothing; send the whole GET object with only `header_code` changed. The fit line values (180 cm / 78 kg / L) are assumed.
  The `redline` theme got product videos, the lookbook video and the tile hover photo (local only, not previewed).
- 2026-12-31: Share-link test (owner approved on the decision card): `melton-crewneck-sweatshirt-tracksuit` full-object `PATCH /products/:id`
  appended a copy of the grey thumb (`...1796774769376075635.webp`) as the 7th gallery image, so it is both the first and the last `og:image`
  (WhatsApp seems to pick the last tag, which was the sweatpants size chart). Snapshots before/after: `.dashboard-cache/snapshots-2026-12-31/`.
  Verified via API (only `images` changed; variant ids, prices, categories unchanged; variation and variation-prop ids were regenerated by
  EasyOrders, names/values the same) and on both domains (7 og:image tags, no cache wait). To revert: PATCH `images` back to the first 5 entries.
  The extra slide is visible in the gallery until it is hidden with CSS/JS (see the next entry).
- 2026-12-31: Share-link image rolled out (owner approved): the same full-object `PATCH` appended the grey thumb as the last gallery image on
  `melton-oversized-hoodie`, `melton-oversized-hoodie-tracksuit`, `melton-crewneck-sweatshirt` and `melton-wide-leg-sweatpants` (original order kept,
  verified vs the snapshots and live og:image on both domains: first and last tag = grey thumb). Hiding: `redline-custom.css` + `redline-custom.js`
  (G1 `ensureGalleryDup`) hide the last slide, its dot and fix the "x/N" counter ONLY when the last image src equals the first; the `redline` theme
  `gallery.liquid` drops the last image under the same condition (built, not previewed: no liquid engine locally). Local preview (LOCAL=1, writes
  blocked) at 390 and 1440 px on all 5 products: one slide fewer, counter N-1. The CSS/JS are NOT uploaded yet: upload both in the dashboard
  (`#/upload-assets`), then put the new URLs in `assets.yaml` and `header-code.html` and update Header Code. Until then shoppers see the grey photo twice.
- 2026-12-31: Duplicate-image hiding live (owner approved; token refreshed). Uploaded `redline-custom.css` and `redline-custom.js` through the dashboard
  `POST /upload` (multipart `file`; works, returns `{"path": url}`), byte-identical to the local files. New URLs in `assets.yaml` and `header-code.html`.
  Header Code updated with `PATCH /stores/settings`: a partial body `{header_code}` fails (HTTP 400, fk_stores_currency), so send the whole GET object
  (minus `created_at`/`updated_at`) with only `header_code` changed; before/after GETs differ only in `header_code`. The previous Header Code is
  backed up in `.dashboard-cache/header-code.backup-2026-12-31.html` (restore = PATCH it back the same way). Verified on both domains: all 5 products
  at 390 and 1440 px show one slide fewer, counter N-1, size charts still visible; `scripts/mobile-menu-check.sh` passes all views.

