# RED Line: GitHub publishing spec

Publish this repository as a public, open-source GitHub repository, **`AhmedUKamel/redline-wear`**,
with its full commit history. Nothing secret may leak, and every commit message must follow
`AGENTS.md` Rule 7.

- **Status:** executed 2026-12-10 (see the `AGENTS.md` change log).
- **Owner decisions (2026-12-10):**
  - **P1. Public scope.** All history, setup, phases, requirements, docs, reports and assets may be public. Only secrets
    (API keys, tokens, passwords, account logins) must not leak.
  - **P2. Files stay as they are.** `AGENTS.md`, `CLAUDE.md` and the docs are published unchanged. Only commit
    **messages** are cleaned, in history and from now on.
  - **P3. License.** MIT covers the code, scripts, docs and config. The brand (name, logo, product photos, store copy) is
    all rights reserved and described in a `NOTICE` file.
  - **P4. Classification.** This is the owner's own family brand. The portfolio lists it as a self-employed side venture.
- **Related:** the portfolio side is `ahmedukamel.github.io/specs/phase-8-redline-wear.md`.

Conventions: **MUST / SHOULD / MAY** follow RFC 2119. Steps are numbered `G0`–`G9` and run in that order. Any step marked
**(approval)** waits for the owner's explicit go-ahead.

---

## 1. Audit results (read-only, 2026-12-10)

| # | Check | Result |
|---|---|---|
| A1 | `.env` and `private/` ever tracked (`git log --all --name-only`) | **Never.** Only `.env.example` appears, and it holds names, not values. Both paths are gitignored. |
| A2 | Values of `CF_API_TOKEN` and `EASYORDERS_API_KEY` in any patch of any commit | **0 occurrences.** Same in the working tree outside `.env`. |
| A3 | Tokens and passwords from `private/accounts.txt` in history | **None.** Two strings matched: the literal `"Authorization:` header text and the Cloudflare **account ID**. Neither is a secret (see A6). |
| A4 | Generic secret patterns (`api_key=`, `token:`, `password=`, `Bearer …`, long random strings) | Only UUIDs (EasyOrders store, product, category and page IDs) and kebab-case file names. |
| A5 | Commit authors and committers | All 101 commits are `ahmedukamel <dev.ahmedkamel@gmail.com>`. No other identities. |
| A6 | Non-secret identifiers that will become public | Cloudflare account ID, zone ID and DNS record IDs; EasyOrders store, product and category UUIDs. These are identifiers, not credentials: none of them grants access without the API token or key. Kept (P1). |
| A7 | Personal data that will become public | Business email `redline.wear.eg@gmail.com`; store phones `+201129236728` (current) and `+201021593552` (old store number, in history); the owner's git email (already public on GitHub); and the local path `/home/warriorduck/...` in `AGENTS.md`. Kept under P1. **The owner should confirm the old number is fine to publish (G0.4).** |
| A8 | Commit messages naming tools or co-authors | No trailers and no tool names. One message names the file `AGENTS.md`: `e6685c7 Set up RedLine ops project: AGENTS.md reference for Cloudflare and EasyOrders`. It is reworded in G2. |
| A9 | Branches and tags | One branch, `master`. No tags. No remote. |
| A10 | Repository size | `.git` 24 MB, `store/` 12 MB (images). No file over 1 MB in the tree, so Git LFS is not needed. |
| A11 | PDFs (`reports/`, `docs/reference/`) | Metadata shows only HeadlessChrome/Chromium and Skia. The text contains no tool names. The blueprint PDF is a team document and is published under P1. |

---

## 2. Target state

### 2.1 Repository

| Setting | Value |
|---|---|
| Name | `AhmedUKamel/redline-wear` |
| Visibility | Public, only after G5 passes. It is created private first. |
| Default branch | `main` (renamed from `master`) |
| Description (≤ 350 chars) | `Operations repo for RED Line (redline-wear.com), an Egyptian apparel store: storefront config as YAML, custom theme CSS/JS, Cloudflare DNS, EasyOrders REST API sync, headless-Chromium checks and image pipelines, with a phased conversion-rate rollout.` |
| Website (homepage) | `https://redline-wear.com` |
| Topics (20) | `e-commerce` `ecommerce-store` `easyorders` `cloudflare` `dns` `conversion-rate-optimization` `configuration-as-code` `yaml` `rest-api` `headless-chrome` `chromium` `imagemagick` `bash` `python` `javascript` `css` `arabic` `rtl` `egypt` `store-operations` |
| Features | Issues on. Wiki, Projects and Discussions off. |
| Security | Secret scanning **on**, push protection **on** (free for public repos). Private vulnerability reporting **on**. |
| Social preview | `store/brand/assets/social/` image (1280×640). Uploaded by hand: GitHub has no API for this. |
| Merge settings | Squash and rebase only, delete head branches after merge. |

### 2.2 New and changed files

| File | Purpose |
|---|---|
| `README.md` | Project landing page (§3) |
| `CHANGELOG.md` | [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format, one section per release tag (§4) |
| `LICENSE` | MIT, `Copyright (c) 2026 Ahmed Kamel` |
| `NOTICE` | Brand carve-out (§5) |
| `SECURITY.md` | How to report a vulnerability or an exposed secret, and the secrets policy (where secrets live and how keys are rotated) |
| `.github/workflows/secret-scan.yml` | gitleaks on every push and pull request, scanning full history (`fetch-depth: 0`) |
| `.gitleaks.toml` | Extends the default rules and allow-lists known UUID ID fields (`remote_id`, `id`), so the A6 identifiers don't raise false alarms |
| `.gitattributes` | `* text=auto eol=lf`, and binary markers for `*.webp *.png *.jpg *.pdf *.ttf *.woff2` |
| `.gitignore` | Add `.DS_Store`, `*.swp` and `/tmp/` to the existing `.env`, `.env.*`, `!.env.example` and `private/` |
| `AGENTS.md` | Content unchanged except: the `.gitignore` layout line ("Local git only, no remote" → "Remote: `github.com/AhmedUKamel/redline-wear` (public)"), layout rows for the new files, and a change-log entry. Rule 7 is unchanged. |
| `docs/github-publishing-spec.md` | This file |

`CLAUDE.md`, `docs/*`, `store/**`, `scripts/**` and `reports/**` are **not** modified (P2).

---

## 3. README.md (content spec)

English. Short paragraphs, every claim backed by a file in the repo. Sections in this order:

1. **Title and one-liner:** `# RED Line — store operations`, followed by the description from §2.1.
   Badges: MIT license, the live store link, and the secret-scan workflow status. No badges for vanity metrics.
2. **What this is.** RED Line sells heavy melton tracksuits, hoodies and sweatpants in Egypt (cash on delivery,
   Arabic RTL storefront). The storefront runs on the hosted EasyOrders platform. The domain is on Cloudflare. This
   repo is the **local source of truth**: every setting, product, page, image and custom script is written here
   first, then synced to the live store and verified.
3. **Architecture:** a Mermaid diagram:
   `visitor → Cloudflare (proxied CNAME, Always HTTPS, 301 www→apex) → EasyOrders storefront`, plus
   `store/*.yaml → (REST API: products, categories, shipping | dashboard checklist: everything else) → EasyOrders`,
   and `scripts/* → headless Chromium checks → both domains`.
4. **Sync model.** Each file carries a `_sync` block (`method: api|dashboard`, `status: draft → ready → synced → changed`,
   `remote_id`, `last_synced`). Explain why there are two methods: only products, categories, orders and shipping
   have a public API. Every write is approved and verified against the live store. Point to
   `store/_sync.example.yaml` and `docs/easyorders-guide.md`.
5. **Repository layout:** the table from `AGENTS.md` "Store configuration", plus `docs/`, `scripts/` and `reports/`.
6. **Tooling.** A table of the 6 scripts, each with what it does, whether it is read-only or writes files, and what it needs:
   `live-settings.py` (Python 3 + PyYAML), `rendered-fonts.sh` and `mobile-menu-check.sh` (Chromium, Node),
   `category-thumbs.sh`, `hero-slides.sh` and `home-banners.sh` (ImageMagick + Chromium, Cairo fonts in `store/brand/assets/fonts/`).
7. **Getting started:** `cp .env.example .env && chmod 600 .env` and fill in the values. Requirements: `curl`, `jq`,
   `python3` + PyYAML, ImageMagick 7, Chromium, Node 22. Include the read-only health check and token check commands
   from `AGENTS.md` "Commands".
8. **Safety rules:** a short summary of AGENTS.md Rules 2–6 (secrets only in `.env`, read freely and confirm writes,
   never retry `POST /orders`, keep the apex/www CNAMEs, rate limit 40 req/min).
9. **Project history:** one row per release (§4) with its date and a one-line summary, linking
   `docs/blueprint-plan.md`, `docs/spec-decisions.md` (D1–D43) and `docs/implementation-specs.md` (WI-01–WI-22).
10. **Lessons learned** (platform quirks found and verified, each one line with its date): `PATCH /categories/:id`
    replaces the whole record and clears product links; a product page can stay stale until a no-change PATCH is sent;
    a theme save can leave the custom domain serving old values until a Home Builder re-save; and `HEAD` returns 520
    via Cloudflare. All are taken from the `AGENTS.md` change log.
11. **License:** MIT for code and docs. Brand assets are reserved; see `NOTICE`.

The README MUST NOT include secret values, the `private/` contents, or any wording that names tools or co-authors.

---

## 4. Releases: CHANGELOG.md and annotated tags

Tags use SemVer: **v0.x** for setup and catalog work, **v1.x** for one blueprint phase each. They are created
**after** G2, because the rewrite changes every hash, so each tag is resolved by **commit subject** (exact match),
not by the hashes below.

| Tag | Date | Tagged commit (subject) | Changelog summary |
|---|---|---|---|
| `v0.1.0` | 2026-12-08 | `Add local store configuration structure, EasyOrders guide, and sync rules` | Project setup: Cloudflare and EasyOrders verified, Always Use HTTPS on, local-first `store/` structure, sync rules. |
| `v0.2.0` | 2026-12-08 | `store: category intro texts verified live` | Store Settings, theme (Cairo fonts, logo, 31 Arabic labels), SEO, store info, categories renamed and reordered with thumbnails and intros. |
| `v0.3.0` | 2026-12-09 | `store: audit local vs live, fix size tables and sweatshirt tracksuit size order, record live footer and store name` | 5 products (116 variants) created via API, real-photo category thumbnails, size-table format, full local-vs-live audit. |
| `v1.0.0` | 2026-12-10 | `store: blueprint phase A` | Phase A: hero slider, trust bar, button colours, announcement bar, footer, checkout fields, COD, policy pages, demo pages removed. |
| `v1.1.0` | 2026-12-10 | `store: blueprint phase B` | Phase B: one-page order form, custom JS/CSS (sticky order bar, size popup, stock badge, phone check), suits badge, homepage sections, verified test order. |
| `v1.2.0` | 2026-12-10 | `store: blueprint phase C` | Phase C: 3XL on all products, size tables with height, fabric wording, buy text, hero slides updated, 267-check audit with 0 differences. |
| `v1.3.0` | 2026-12-10 | `store: phase D verified and closed` | Phase D: new phone and WhatsApp, mobile menu fix, flat 100 EGP shipping and free from 1,500 EGP, announcement line, test orders. |
| `v1.4.0` | 2026-12-10 | `store: category intro styling live` | Custom add-to-cart button, dark checkout header, cart link colour, category intro card. |
| `v1.4.1` | publish day | the G3 commit | Repository published: README, CHANGELOG, LICENSE, NOTICE, SECURITY, secret-scan workflow. |

- Tags are **annotated** (`git tag -a vX.Y.Z -m "vX.Y.Z: <summary>"`) and created under the owner's git identity.
- `CHANGELOG.md` has one `## [x.y.z] - YYYY-MM-DD` section per row, with *Added / Changed / Fixed / Removed* entries
  taken from the `AGENTS.md` change log. The comparison links at the bottom use `compare/vA...vB`.
- A **GitHub Release** is created for each tag (`gh release create vX.Y.Z --notes-file <section>`), and `v1.4.1` is
  marked latest.

---

## 5. NOTICE (brand carve-out)

> The MIT License in `LICENSE` covers the source code, scripts, documentation and configuration files in this
> repository. It does **not** cover the RED Line name, logo and brand identity, the product photographs, or the
> store's marketing and policy copy (in `store/brand/assets/`, `store/catalog/**/images/`, `store/home/media/`,
> `store/pages/`, `store/settings/store-info.yaml` and `reports/`). These are © 2026 RED Line, all rights reserved,
> and may not be reused without written permission. Third-party fonts in `store/brand/assets/fonts/` (Cairo) are
> under the SIL Open Font License 1.1.

The Cairo font's `OFL.txt` MUST be present next to the font files. If it is missing, add it in G3.

---

## 6. Execution steps

### G0. Preconditions
1. Clean working tree on `master` (`git status --short` is empty).
2. Install the tools: `sudo pacman -S git-filter-repo gitleaks` (Arch). The fallback for G2 is `git filter-branch --msg-filter`.
3. **Back up** outside the repo:
   `git bundle create ~/Work/_backups/redline-pre-publish-2026-12-10.bundle --all`, then `git bundle verify` it.
4. Owner confirms A7: the old store phone `+201021593552` and the local path in `AGENTS.md` may be published.

### G1. Secret gate (must pass before anything is pushed)
1. `gitleaks git --log-opts="--all" --redact -v .` exits 0, after the `.gitleaks.toml` allow-list for UUID ID fields.
   Any other finding stops the process.
2. Re-run the A2 check (`.env` values vs. `git log --all -p`), counting matches **without printing values**. Expect 0.
3. `git ls-files | grep -E '^(\.env$|private/)'` returns nothing.

### G2. Clean commit messages (history rewrite; files untouched)
1. Reword the only affected message:
   `Set up RedLine ops project: AGENTS.md reference for Cloudflare and EasyOrders` →
   `Set up RedLine ops project: operations reference for Cloudflare and EasyOrders`.
   Use `git filter-repo --message-callback`, which replaces the text and strips any `Co-authored-by:` or
   `Generated with` lines as a safety net. File contents, authors and dates are unchanged.
2. Verify:
   - `git log --all --format=%B` contains none of the AGENTS.md Rule 7 terms (tool names, `co-authored`, `generated with`).
   - `git diff <backup-tip> HEAD --stat` is **empty**, so the tree is identical.
   - The commit count is still 101.
   - Every author and committer is still the owner's identity.
3. `git branch -m master main`.

### G3. Repository files (one commit)
1. Add the §2.2 files with the §3–§5 content. Update the `AGENTS.md` layout and change log.
2. Commit as the owner: `docs: README, changelog, license, security policy and secret scanning for publishing`.
   No trailers.
3. Re-run G1 on the new commit.

### G4. Tags
Create the 9 annotated tags from §4, matching commit subjects with `git log --format='%H %s' | grep -F`. Check that
each resolves to exactly one commit. Run `git tag -n1` to review them.

### G5. Create the repository as private and push **(approval)**
Using HTTPS through `gh`, because this shell has no SSH agent:
```bash
gh auth setup-git
gh repo create AhmedUKamel/redline-wear --private --source . --remote origin \
  --description "<§2.1 description>" --homepage https://redline-wear.com --disable-wiki
git push -u origin main && git push origin --tags
gh repo edit AhmedUKamel/redline-wear --add-topic e-commerce,ecommerce-store,easyorders,cloudflare,dns,\
conversion-rate-optimization,configuration-as-code,yaml,rest-api,headless-chrome,chromium,imagemagick,bash,python,\
javascript,css,arabic,rtl,egypt,store-operations --enable-projects=false --enable-discussions=false \
  --enable-squash-merge --enable-rebase-merge --enable-merge-commit=false --delete-branch-on-merge
```
Then check on GitHub:
- The file list shows no `.env` and no `private/`.
- The commit count is 102 (101 + G3).
- All 9 tags are present.
- The `secret-scan` workflow run is green.

### G6. Make public **(approval)**
1. `gh repo edit AhmedUKamel/redline-wear --visibility public --accept-visibility-change-consequences`
2. Turn on security:
   `gh api -X PATCH repos/AhmedUKamel/redline-wear -F 'security_and_analysis[secret_scanning][status]=enabled' -F 'security_and_analysis[secret_scanning_push_protection][status]=enabled'`
   and `gh api -X PUT repos/AhmedUKamel/redline-wear/private-vulnerability-reporting`.
3. After about 5 minutes, check that the **Security → Secret scanning** tab shows 0 alerts.

### G7. Releases
`gh release create` for each tag, oldest first, with the matching CHANGELOG section as notes, and `--latest` on `v1.4.1`.

### G8. Manual UI steps (owner)
1. Upload the social preview image (Settings → General → Social preview).
2. Pin `redline-wear` on the GitHub profile. The portfolio's Open Source strip shows profile pins, so this links the
   two specs. 4 of 6 pin slots are in use.

### G9. Ongoing rules
- Every future commit follows AGENTS.md Rule 7. The owner's identity is the only author, and there are no trailers.
- Push protection and `secret-scan.yml` stay on. If a secret is ever pushed, **rotate it first** (Cloudflare token or
  EasyOrders key, as described in `AGENTS.md` "Conventions"), then clean the history.
- Every new phase gets a CHANGELOG section, a tag and a release.

---

## 7. Acceptance criteria

- [ ] `gitleaks` reports 0 findings on full history, both locally (G1) and in CI.
- [ ] The values of `CF_API_TOKEN`, `EASYORDERS_API_KEY` and anything from `private/` appear nowhere in the public repo.
- [ ] No commit message on any branch or tag contains a Rule 7 term. Authors and committers are only the owner.
- [ ] The tree after G2 is byte-identical to the backup. Only messages changed.
- [ ] The repository is public with the §2.1 description, homepage link and 20 topics. Secret scanning and push protection are on.
- [ ] README, CHANGELOG, LICENSE, NOTICE and SECURITY are present and render on GitHub, and the Mermaid diagram renders.
- [ ] 9 annotated tags and 9 releases exist, and `v1.4.1` is latest.
- [ ] The repository is pinned on the profile and shows in the portfolio's Open Source strip after the next deploy.

## 8. Rollback

- **Before G5:** `git clone ~/Work/_backups/redline-pre-publish-2026-12-10.bundle` restores the original repo exactly.
- **After G5 or G6:** `gh repo edit --visibility private` hides the repo, and `gh repo delete` removes it. If a secret
  was exposed, rotate it **first**: forks and caches can keep public content even after deletion.

## 9. Out of scope

- Changing file contents for wording reasons (P2).
- Git LFS, Dependabot, CODEOWNERS and issue or PR templates (single-owner operations repo, no dependency manifest).
- Any change to the live store, Cloudflare or EasyOrders.
