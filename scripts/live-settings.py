#!/usr/bin/env python3
"""Read the store's live settings from the public storefront (read-only, no credentials).

EasyOrders has no API for Store Settings, but every storefront page embeds them in the
Next.js data blob (<script id="__NEXT_DATA__">). This script prints the fields we track,
so dashboard-synced files can be verified against what is actually live.

Usage:
  python3 -I scripts/live-settings.py            # summary of tracked fields (JSON)
  python3 -I scripts/live-settings.py --raw      # full appSettings + themeSettings
  python3 -I scripts/live-settings.py URL        # another storefront URL
"""
import json
import re
import sys
import urllib.request

DEFAULT_URL = "https://redline-wear.com/"


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (store-settings-check)"})
    with urllib.request.urlopen(req, timeout=30) as r:  # GET only (HEAD returns 520 via Cloudflare)
        return r.read().decode("utf-8")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    raw = "--raw" in sys.argv
    html = fetch(args[0] if args else DEFAULT_URL)
    m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', html, re.S)
    if not m:
        sys.exit("__NEXT_DATA__ not found: storefront layout changed")
    pp = json.loads(m.group(1))["props"]["pageProps"]
    app, theme = pp.get("appSettings") or {}, pp.get("themeSettings") or {}
    if raw:
        print(json.dumps({"appSettings": app, "themeSettings": theme}, ensure_ascii=False, indent=2))
        return
    fonts = re.findall(r"fonts\.googleapis\.com/css2\?family=([^:&\"]+)", html)
    cfg = theme.get("theme_config") or {}
    td = theme.get("theme_data") or {}
    out = {
        # Store Settings (#/main-settings) -> store/settings/general.yaml
        "general": {
            "store_language": app.get("lang"),
            "store_name": app.get("title"),
            "store_link_subdomain": app.get("name"),
            "website_color": app.get("primary_color"),
            "header_color": app.get("secondary_color"),
            "top_header_text": app.get("top_header_text"),
            "store_logo": app.get("logo"),
            "favicon": app.get("icon"),
            "default_shipping_price": app.get("shipping_cost"),
            "font": app.get("font"),
            "currency_symbol": app.get("currency_symbol"),
            "disable_auto_select_shipping_area": app.get("disable_auto_select_city"),
            "disable_auto_select_variant": app.get("disable_auto_select_variant"),
        },
        # Custom theme -> store/theme/theme.yaml
        "theme": {
            "theme": app.get("theme"),
            "is_custom_theme": app.get("is_custom_theme"),
            "font_family_arabic": td.get("font_family_arabic"),
            "font_google_families": td.get("font_google_families"),
            "palette_set": {k: v for k, v in (theme.get("palette") or {}).items() if v},
            "announcement_bar": cfg.get("announcement_bar"),
            "header_logo": (cfg.get("header") or {}).get("logo"),
        },
        "html": {"google_fonts_loaded": sorted(set(fonts))},
        # Not exposed publicly: country, time zone, currency code, main website address,
        # custom domain. Verify those in the dashboard (domain: health check in AGENTS.md).
    }
    print(json.dumps(out, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
