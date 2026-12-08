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
- `.gitignore`: keeps `.env` out of git. Local git only, no remote.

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
- `GET /orders/:uuid`, `GET /orders/short/:short_id`, `POST /orders`, update status, add notes.
  There is **no** "list all orders" endpoint.
- `PATCH /shipping` with body `{"is_active":true,"cities":"cairo:30,alexander:40"}`
- Query params: `filter=field||op||value` (eq, ne, gt, lt, gte, lte, $in, cont, isnull, notnull), `sort=field,DESC`, `limit`, `page`, `fields`, `join`
- Webhooks are created in the dashboard (Public API, then Webhooks). Events: order created, order status update. The secret arrives in a `secret` header.

## Commands
Always load the secrets first, inside this directory:
```bash
cd /home/warriorduck/Work/ClaudeCode/RedLine && set -a && source .env && set +a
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
curl -s  -o /dev/null -w '%{http_code} %{redirect_url}\n' http://redline-wear.com/   # expect 308 to https
```

`dig` is not installed. Use DNS over HTTPS instead:
`curl -s -H 'accept: application/dns-json' 'https://cloudflare-dns.com/dns-query?name=redline-wear.com&type=NS' | jq .Answer`

## Conventions
- Tools: `curl` + `jq` only (no wrangler/flarectl needed).
- Keep this file's reference tables in sync after any approved change, and add a change-log entry.
- Rotating a credential: update `.env` only, then re-run the token/key checks above.

## Store details
<!-- To be filled with the store/brand details from the user. -->

## Change log
- 2026-12-08: Project set up. Verified Cloudflare token and zone, DNS records, and the EasyOrders
  API key. Enabled Cloudflare **Always Use HTTPS** (was off), with user approval.
