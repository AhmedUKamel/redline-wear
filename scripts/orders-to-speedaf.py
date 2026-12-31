#!/usr/bin/env python3
"""Fill the Speedaf bulk-waybill template with EasyOrders orders (WI-34). Read-only on EasyOrders (GET only).

Usage (from the repo root):
  python3 -I scripts/orders-to-speedaf.py                  # orders since the last run, status `confirmed`
  python3 -I scripts/orders-to-speedaf.py --from 1 --to 3 --status any --sample
  python3 -I scripts/orders-to-speedaf.py --reexport 1005  # export an order again on purpose

Output: exports/speedaf/<YYYY-MM-DD_HHMM>_speedaf.xlsx and <...>_review.txt (gitignored, chmod 700/600: customer data).
State: exports/.exported.json (order numbers already exported, last number checked). --sample writes the file but does
not record anything as exported. Nothing from an order is printed beyond counts and order numbers.
"""
import argparse, datetime, json, os, re, shutil, sys, time, urllib.error, urllib.request, zipfile
from xml.sax.saxutils import escape

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONF = os.path.join(ROOT, "store/operations/speedaf/speedaf.yaml")
TEMPLATE = os.path.join(ROOT, "store/operations/speedaf/template.xlsx")  # Speedaf «Order import template 1 Fixed Sender» (English)
TEMPLATE_AR = os.path.join(ROOT, "store/operations/speedaf/template_ar.xlsx")  # older Arabic template: only its Arabic area names are used for matching
PRODUCTS = os.path.join(ROOT, "store/catalog/products")
EXPORTS = os.path.join(ROOT, "exports")
OUTDIR = os.path.join(EXPORTS, "speedaf")
STATE = os.path.join(EXPORTS, ".exported.json")
API = "https://api.easy-orders.net/api/v1/external-apps"
SHEET = "xl/worksheets/sheet1.xml"
AREA_SHEET = "xl/worksheets/sheet3.xml"


# ---------- helpers ----------
def api_key():
    with open(os.path.join(ROOT, ".env"), encoding="utf-8") as f:
        for line in f:
            if line.startswith("EASYORDERS_API_KEY="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    sys.exit("EASYORDERS_API_KEY missing in .env")


def get_order(n, key):
    req = urllib.request.Request(f"{API}/orders/short/{n}", headers={"Api-Key": key, "Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        if e.code in (400, 404):
            return None
        if e.code == 429:
            time.sleep(60)
            return get_order(n, key)
        raise


AR_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹", "01234567890123456789")


def norm(s):
    """Normalize Arabic for matching: alef/ya/ta-marbuta forms, no tatweel/diacritics, single spaces."""
    s = (s or "").translate(AR_DIGITS)
    s = re.sub(r"[ً-ْـ]", "", s)
    s = re.sub("[أإآ]", "ا", s).replace("ة", "ه").replace("ى", "ي")
    s = re.sub(r"[^\w\s]", " ", s)
    return " " + re.sub(r"\s+", " ", s).strip() + " "


def strip_prefix(name):
    n = norm(name)
    for p in (" منطقه ", " قسم ", " مدينه ", " مركز ", " حي "):
        if n.startswith(p) and len(n) > len(p) + 2:
            n = " " + n[len(p):]
    return n


def phone(p):
    d = re.sub(r"\D", "", (p or "").translate(AR_DIGITS))
    if d.startswith("0020"):
        d = d[4:]
    elif d.startswith("20") and len(d) == 12:
        d = d[2:]
    if len(d) == 10 and d.startswith("1"):
        d = "0" + d
    return d


def shared_strings(z):
    xml = z.read("xl/sharedStrings.xml").decode("utf-8")
    return ["".join(re.findall(r"<t[^>]*>(.*?)</t>", si, re.S)) for si in re.findall(r"<si>(.*?)</si>", xml, re.S)]


def read_areas(z):
    """Rows of «بيانات العنوان لسبيداف»: (area, city, dropdown label)."""
    ss = shared_strings(z)
    xml = z.read(AREA_SHEET).decode("utf-8")
    out = []
    for row in re.findall(r"<row [^>]*>(.*?)</row>", xml, re.S)[1:]:
        cells = {}
        for col, attrs, v in re.findall(r'<c r="([A-Z]+)\d+"([^>]*)>(?:<v>(.*?)</v>)?', row):
            cells[col] = ss[int(v)] if 't="s"' in attrs and v else (v or "")
        if cells.get("C"):
            out.append((cells.get("A", ""), cells.get("B", ""), cells["C"]))
    return out


def match_area(order, conf, areas):
    """Return (label, candidates). label is set only when exactly one area matches."""
    gov = norm(order.get("government"))
    cities = None
    for g, cs in (conf.get("governorate_cities") or {}).items():
        if norm(g) == gov:
            cities = {norm(c) for c in cs}
    pool = [a for a in areas if cities is None or norm(a[1]) in cities]
    text = norm(order.get("address"))
    hits = []
    for area, city, label in pool:
        for n in {norm(area), strip_prefix(area)}:
            if len(n.strip()) >= 3 and n in text:
                hits.append((len(n), label, n, norm(city), norm(area) == norm(city)))
                break
    if not hits:
        return "", [a[2] for a in pool] if len(pool) <= 12 else []
    # «مدينة نصر ... مكرم عبيد»: the city-wide area gives way to a more specific area of the same city
    specific_cities = {h[3] for h in hits if not h[4]}
    hits = [h for h in hits if not (h[4] and h[3] in specific_cities)]
    hits.sort(reverse=True)
    best = hits[0]
    # keep the longest hit when every other hit is part of it (e.g. «العبور الجديده» over «العبور»)
    others = [h for h in hits[1:] if h[2] not in best[2]]
    if not others:
        return best[1], []
    return "", sorted({h[1] for h in hits})


def products_by_id():
    out = {}
    for slug in os.listdir(PRODUCTS):
        p = os.path.join(PRODUCTS, slug, "product.yaml")
        if slug.startswith("_") or not os.path.exists(p):
            continue
        d = yaml.safe_load(open(p, encoding="utf-8"))
        rid = (d.get("_sync") or {}).get("remote_id")
        if rid:
            out[rid] = (slug, d.get("name") or slug)
    return out


def row_for(order, conf, areas, prods):
    weights = conf.get("shipping_weight_kg") or {}
    parts, qty, weight, missing_w = [], 0, 0.0, False
    for it in order.get("cart_items") or []:
        q = int(it.get("quantity") or 0)
        slug, name = prods.get(it.get("product_id"), (None, (it.get("product") or {}).get("name", "")))
        props = [vp.get("variation_prop") for vp in ((it.get("variant") or {}).get("variation_props") or [])]
        parts.append(f"{name}{' (' + ' / '.join(p for p in props if p) + ')' if props else ''} ×{q}")
        qty += q
        if slug in weights:
            weight += q * float(weights[slug])
        else:
            missing_w = True
    goods = " + ".join(parts)
    mx = int(conf.get("goods_name_max") or 0)
    if mx and len(goods) > mx:
        goods = goods[: mx - 1] + "…"
    note = (order.get("note") or "").strip()
    alt = phone(order.get("phone_alt"))
    if alt:
        note = (note + " | " if note else "") + f"تليفون بديل: {alt}"
    label, cands = match_area(order, conf, areas)
    addr = " - ".join(x for x in [(order.get("government") or "").strip(), (order.get("address") or "").strip()] if x)
    if order.get("sa_national_address"):
        addr += " | " + order["sa_national_address"].strip()
    cells = {
        "A": str(order.get("short_id")), "B": conf.get("goods_type", "Normal"), "C": goods, "D": qty,
        "E": round(weight, 2) if weight and not missing_w else "", "F": order.get("total_cost") or 0,
        "G": conf.get("insured_value", ""), "H": conf.get("allow_open_parcel", "Yes"), "I": note,
        "J": (order.get("full_name") or "").strip(), "K": phone(order.get("phone")), "L": label, "M": addr,
        "N": "", "O": conf.get("delivery_method", "Deliver"),
    }
    return cells, cands, missing_w


def cell_xml(col, r, v):
    if v == "" or v is None:
        return ""
    if isinstance(v, (int, float)) and not isinstance(v, bool):
        return f'<c r="{col}{r}"><v>{v}</v></c>'
    return f'<c r="{col}{r}" t="inlineStr"><is><t xml:space="preserve">{escape(str(v))}</t></is></c>'


def write_xlsx(rows, out):
    """Copy the template and put the rows from row 3 in sheet 1; every other part stays byte-identical."""
    with zipfile.ZipFile(TEMPLATE) as zin, zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zout:
        for info in zin.infolist():
            data = zin.read(info.filename)
            if info.filename == SHEET:
                xml = data.decode("utf-8")
                n = len(rows)
                # drop the template's empty rows that will be replaced
                xml = re.sub(r'<row r="(\d+)"[^>]*?(?:/>|>.*?</row>)',
                             lambda m: "" if 3 <= int(m.group(1)) < 3 + n else m.group(0), xml, flags=re.S)
                new = "".join(
                    f'<row r="{3 + i}" spans="1:15">' + "".join(cell_xml(c, 3 + i, cells[c]) for c in "ABCDEFGHIJKLMNO") + "</row>"
                    for i, cells in enumerate(rows))
                xml = re.sub(r'(<row r="2"[^>]*>.*?</row>)', lambda m: m.group(1) + new, xml, count=1, flags=re.S)
                last = max(10, 2 + n)
                xml = re.sub(r'<dimension ref="[^"]*"/>', f'<dimension ref="A1:O{last}"/>', xml, count=1)
                data = xml.encode("utf-8")
            zout.writestr(info, data)


# ---------- main ----------
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--from", dest="start", type=int)
    ap.add_argument("--to", dest="end", type=int)
    ap.add_argument("--status", help="order status to export (default from speedaf.yaml); 'any' for all")
    ap.add_argument("--reexport", type=int, action="append", default=[], help="order number to export again")
    ap.add_argument("--sample", action="store_true", help="write the file but record nothing as exported")
    a = ap.parse_args()

    conf = yaml.safe_load(open(CONF, encoding="utf-8"))
    status = a.status or conf.get("default_status", "confirmed")
    os.makedirs(OUTDIR, exist_ok=True)
    os.chmod(EXPORTS, 0o700)
    os.chmod(OUTDIR, 0o700)
    state = json.load(open(STATE)) if os.path.exists(STATE) else {}
    state.setdefault("exported", []); state.setdefault("last_checked", 0); state.setdefault("waiting", [])
    done = set(state["exported"])

    with zipfile.ZipFile(TEMPLATE) as z:
        en = read_areas(z)
    with zipfile.ZipFile(TEMPLATE_AR) as z:
        ar = read_areas(z)
    if len(en) != len(ar):
        sys.exit(f"Area lists differ in length ({len(en)} English, {len(ar)} Arabic): update template_ar.xlsx")
    # both lists are in the same order: match on the Arabic name, write the English dropdown value
    areas = [(a[0], a[1], e[2]) for a, e in zip(ar, en)]
    prods = products_by_id()
    key = api_key()

    if a.reexport:
        numbers = list(a.reexport)
    else:
        start = a.start or state["last_checked"] + 1
        # orders seen earlier with another status (e.g. still pending) are checked again first
        waiting = [] if a.start else [w for w in state["waiting"] if w < start]
        numbers = list(waiting) + list(range(start, (a.end or start + 10000) + 1))
    still_waiting = set()

    orders, misses, last_seen, skipped = [], 0, state.get("last_checked", 0), {"done": 0, "status": 0}
    for n in numbers:
        o = get_order(n, key)
        time.sleep(1.6)  # <= 40 requests/min
        if o is None:
            if n in state["waiting"]:
                continue
            misses += 1
            if not a.reexport and a.end is None and misses >= 2:
                break
            continue
        misses = 0
        last_seen = max(last_seen, n)
        if n in done and n not in a.reexport:
            skipped["done"] += 1
            continue
        if status != "any" and o.get("status") != status and n not in a.reexport:
            skipped["status"] += 1
            if o.get("status") not in ("canceled", "cancelled", "returned", "delivered"):
                still_waiting.add(n)
            continue
        orders.append(o)

    print(f"Speedaf areas: {len(areas)}; orders read: {len(orders) + sum(skipped.values())}; "
          f"to export: {len(orders)}; skipped (already exported): {skipped['done']}; skipped (status ≠ {status}): {skipped['status']}")
    if not orders:
        if not a.sample and not a.reexport:
            state["last_checked"] = last_seen
            state["waiting"] = sorted(still_waiting)
            json.dump(state, open(STATE, "w"))
            os.chmod(STATE, 0o600)
        print("Nothing to write.")
        return

    rows, review, matched = [], [], 0
    for o in orders:
        cells, cands, missing_w = row_for(o, conf, areas, prods)
        rows.append(cells)
        if cells["L"]:
            matched += 1
        else:
            review.append(f"#{cells['A']}  {o.get('government', '')} | {o.get('address', '')}\n"
                          f"   area not matched; pick in column L. "
                          + (f"Candidates: {' ، '.join(cands)}" if cands else "No Speedaf area name found in the address."))
        if missing_w:
            review.append(f"#{cells['A']}  weight left empty (a product has no shipping_weight_kg)")

    stamp = datetime.datetime.now().strftime("%Y-%m-%d_%H%M")
    out = os.path.join(OUTDIR, f"{stamp}_speedaf{'_sample' if a.sample else ''}.xlsx")
    write_xlsx(rows, out)
    rev = out[:-5] + "_review.txt"
    notes = []
    if (conf.get("shipping_weight_kg") or {}).get("assumed"):
        notes.append("Weights (column E) use ASSUMED values from speedaf.yaml (open point G-5).")
    if not conf.get("insured_value"):
        notes.append("Insured value (column G) left empty (open point G-6).")
    with open(rev, "w", encoding="utf-8") as f:
        f.write(f"Speedaf export {stamp}: {len(rows)} orders, area matched automatically for {matched}.\n")
        f.write("\n".join(notes + [""] + review) + "\n")
    for p in (out, rev):
        os.chmod(p, 0o600)

    if not a.sample:
        state["exported"] = sorted(done | {int(r["A"]) for r in rows})
        if not a.reexport:
            state["last_checked"] = last_seen
            state["waiting"] = sorted(still_waiting)
        json.dump(state, open(STATE, "w"))
        os.chmod(STATE, 0o600)
    print(f"Wrote {os.path.relpath(out, ROOT)} ({len(rows)} rows, {matched} areas matched) and the review file.")


if __name__ == "__main__":
    main()
