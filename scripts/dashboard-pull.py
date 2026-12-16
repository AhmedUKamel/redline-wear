#!/usr/bin/env python3
"""Read-only pull of dashboard-only settings from the EasyOrders dashboard API, plus a drift report.

Usage (from the repo root):
  python3 -I scripts/dashboard-pull.py            # pull everything, save raw JSON, print the drift summary
  python3 -I scripts/dashboard-pull.py --no-save  # same, without writing .dashboard-cache/
  python3 -I scripts/dashboard-pull.py --help

What it does:
  - Sends GET requests only, to https://api.easy-orders.net/api/v1, with the owner's dashboard login token
    (EASYORDERS_DASHBOARD_TOKEN in .env; a leading "Bearer " is tolerated). Any other method or host is refused.
  - Saves each response as raw JSON in .dashboard-cache/ (gitignored, local only).
  - Compares the live values with the local source of truth in store/ and prints only the differences in
    settings and content (no tokens, no customer data). It never writes to store/.

Endpoints: stores/settings, simple-pages, plugins/social-links, checkout-fields, pages/home,
coupons/settings, general-settings.
"""
import argparse
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

try:
    import yaml
except ImportError:  # PyYAML is the project's standard YAML reader (see AGENTS.md Conventions)
    sys.exit("PyYAML is required: the local store/ files are YAML.")

ROOT = Path(__file__).resolve().parent.parent
ENV_FILE = ROOT / ".env"
CACHE = ROOT / ".dashboard-cache"
API_HOST = "api.easy-orders.net"
API_BASE = f"https://{API_HOST}/api/v1"
MIN_INTERVAL = 60 / 40 + 0.1  # EasyOrders limit: 40 requests/minute
ENDPOINTS = [
    "stores/settings",
    "simple-pages",
    "plugins/social-links",
    "checkout-fields",
    "pages/home",
    "coupons/settings",
    "general-settings",
]
SOCIAL = ["facebook", "instagram", "twitter", "linkedin", "tiktok", "youtube", "snapchat"]


class PullError(Exception):
    """Errors carry only a status and a path, never the token or a response body."""


def load_token():
    if not ENV_FILE.is_file():
        raise PullError(".env not found in the repo root")
    for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
        key, sep, val = line.partition("=")
        if sep and key.strip() == "EASYORDERS_DASHBOARD_TOKEN":
            val = val.strip().strip('"').strip("'").strip()
            if val[:7].lower() == "bearer ":
                val = val[7:].strip()
            if not val:
                break
            return val
    raise PullError("EASYORDERS_DASHBOARD_TOKEN is missing or empty in .env")


class Client:
    def __init__(self, token):
        self._token = token
        self._last = 0.0
        self.count = 0

    def request(self, method, path):
        if method != "GET":
            raise PullError(f"refused: {method} {path} (this script is read-only)")
        url = f"{API_BASE}/{path.lstrip('/')}"
        if urllib.parse.urlsplit(url).hostname != API_HOST:
            raise PullError(f"refused: host for {path} is not {API_HOST}")
        wait = self._last + MIN_INTERVAL - time.monotonic()
        if wait > 0:
            time.sleep(wait)
        req = urllib.request.Request(url, method="GET", headers={
            "Authorization": f"Bearer {self._token}",
            "Accept": "application/json",
            "User-Agent": "redline-dashboard-pull",
        })
        self._last = time.monotonic()
        self.count += 1
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                body = resp.read()
        except urllib.error.HTTPError as e:
            hint = " (token expired or wrong: copy it again from the dashboard)" if e.code == 401 else ""
            raise PullError(f"HTTP {e.code} on GET {path}{hint}") from None
        except (urllib.error.URLError, TimeoutError) as e:
            reason = getattr(e, "reason", e)
            raise PullError(f"network error on GET {path}: {type(reason).__name__}") from None
        try:
            return json.loads(body)
        except ValueError:
            raise PullError(f"GET {path} did not return JSON") from None

    def get(self, path):
        return self.request("GET", path)


def read_yaml(rel):
    p = ROOT / rel
    return yaml.safe_load(p.read_text(encoding="utf-8")) if p.is_file() else None


def strip_html_comments(text):
    return re.sub(r"<!--.*?-->", "", text or "", flags=re.S).strip()


def short(v, n=70):
    s = json.dumps(v, ensure_ascii=False)
    return s if len(s) <= n else s[: n - 1] + "…"


class Report:
    def __init__(self):
        self.diffs = 0

    def section(self, name):
        print(f"\n[{name}]")

    def ok(self, what):
        print(f"  ok    {what}")

    def diff(self, what, live, local):
        self.diffs += 1
        print(f"  DIFF  {what}\n        live : {short(live)}\n        local: {short(local)}")

    def check(self, what, live, local):
        (self.ok(what) if live == local else self.diff(what, live, local))

    def note(self, what):
        print(f"  note  {what}")


def drift(data, r):
    st = data.get("stores/settings") or {}

    r.section("SEO (store/settings/seo.yaml)")
    seo = read_yaml("store/settings/seo.yaml") or {}
    r.check("title", st.get("title"), seo.get("main_site_title"))
    r.check("meta_description", st.get("meta_description"), seo.get("meta_description"))

    r.section("Header code (store/theme/header-code.html, comment block ignored)")
    hc = ROOT / "store/theme/header-code.html"
    local_hc = strip_html_comments(hc.read_text(encoding="utf-8")) if hc.is_file() else None
    r.check("header_code", strip_html_comments(st.get("header_code")), local_hc)

    r.section("Store settings (live values, for reference)")
    r.note("theme=%s font=%s lang=%s primary=%s secondary=%s" % tuple(
        st.get(k) for k in ("theme", "font", "lang", "primary_color", "secondary_color")))

    r.section("Social links (store/settings/social-links.yaml)")
    sl = data.get("plugins/social-links") or {}
    loc = read_yaml("store/settings/social-links.yaml") or {}
    for k in SOCIAL:
        entry = loc.get(k) or {}
        local_url = entry.get("url") if isinstance(entry, dict) else entry
        live_url = sl.get(k) or ""
        r.check(k, live_url, local_url or "")
    r.note(f"plugin is_active={sl.get('is_active')}")

    r.section("Pages (store/pages/*.yaml)")
    live_pages = {p.get("slug"): p for p in (data.get("simple-pages") or [])}
    local_pages = {}
    for f in sorted((ROOT / "store/pages").glob("*.yaml")):
        y = yaml.safe_load(f.read_text(encoding="utf-8")) or {}
        if y.get("slug"):
            local_pages[y["slug"]] = y
    for slug in sorted(set(live_pages) | set(local_pages)):
        lv, lc = live_pages.get(slug), local_pages.get(slug)
        if not lv or not lc:
            r.diff(f"page {slug}", "present" if lv else "missing", "present" if lc else "missing")
            continue
        for k in ("title", "is_active", "show_in_header", "show_in_footer"):
            r.check(f"{slug}.{k}", lv.get(k), lc.get(k))

    r.section("Home sections (store/home/home-builder.yaml)")
    live = data.get("pages/home") or []
    local = (read_yaml("store/home/home-builder.yaml") or {}).get("sections") or []

    def norm_local(s):  # local naming -> dashboard section type
        t = s.get("type")
        if t == "product_list":
            return s.get("format") or "products-list"
        if t == "trust_promise":
            return "custom-home-section"
        return t

    r.check("section order", [s.get("type") for s in live], [norm_local(s) for s in local])
    for i, (lv, lc) in enumerate(zip(live, local), 1):
        d = lv.get("data") or {}
        if d.get("title") is not None or "title" in lc:
            if lv.get("type", "").startswith("products-"):
                r.check(f"{i}. {lv.get('type')} title", d.get("title"), lc.get("title"))
        if lv.get("type") == "slider":
            live_imgs = [(x.get("image"), x.get("mobile_image")) for x in d.get("images") or []]
            loc_imgs = [(x.get("remote_url"), x.get("mobile_remote_url")) for x in lc.get("slides") or []]
            r.check(f"{i}. slider images", live_imgs, loc_imgs)
        if lv.get("type") == "banner":
            live_imgs = [(x.get("image"), x.get("mobile_image")) for x in d.get("images") or []]
            r.check(f"{i}. banner images", live_imgs, [(lc.get("remote_url"), lc.get("mobile_remote_url"))])

    r.section("Checkout fields (store/settings/checkout-fields.yaml)")
    cf = sorted(data.get("checkout-fields") or [], key=lambda x: x.get("position") or 0)
    r.note("live: " + ", ".join(
        f"{x.get('key')}{'*' if x.get('is_required') else ''}{'' if x.get('is_active') else ' (off)'}" for x in cf))
    r.note("* required. Compared by eye: the local file uses its own field names.")

    r.section("Other flags")
    r.note(f"coupons/settings is_active={(data.get('coupons/settings') or {}).get('is_active')}")
    r.note(f"general-settings is_otp_enabled={(data.get('general-settings') or {}).get('is_otp_enabled')}")


def main():
    ap = argparse.ArgumentParser(
        description="Read-only pull of EasyOrders dashboard settings (GET only) with a drift report against store/.",
        epilog="Raw responses go to .dashboard-cache/ (gitignored). Token: EASYORDERS_DASHBOARD_TOKEN in .env.")
    ap.add_argument("--no-save", action="store_true", help="do not write the raw JSON to .dashboard-cache/")
    ap.add_argument("--only", metavar="PATH", action="append", choices=ENDPOINTS,
                    help="pull only this endpoint (repeatable); the drift report then covers only what was pulled")
    args = ap.parse_args()

    try:
        client = Client(load_token())
        data = {}
        for path in args.only or ENDPOINTS:
            data[path] = client.get(path)
            print(f"GET {path}: ok")
    except PullError as e:
        sys.exit(f"error: {e}")

    if not args.no_save:
        CACHE.mkdir(mode=0o700, exist_ok=True)
        for path, body in data.items():
            (CACHE / (path.replace("/", "_") + ".json")).write_text(
                json.dumps(body, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"saved {len(data)} responses to {CACHE.relative_to(ROOT)}/")

    r = Report()
    drift(data, r)
    print(f"\n{client.count} GET requests, {r.diffs} difference(s) found.")


if __name__ == "__main__":
    main()
