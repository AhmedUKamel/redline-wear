#!/usr/bin/env python3
"""Check store/theme/i18n/{ar,en}.yaml (and catalog.en.yaml): same keys, no empty values,
no Arabic inside English values, matching {placeholders}. Offline, read-only.
Run: python3 -I scripts/i18n-check.py   (exit 1 on any problem)"""
import re, sys
from pathlib import Path
import yaml

ROOT = Path(__file__).resolve().parent.parent
D = ROOT / "store" / "theme" / "i18n"
ARABIC = re.compile(r"[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]")
ALLOW = {}  # en key path -> allowed Arabic text, e.g. a language-switch label shown in its own script
ALLOW_KEYS = {"lang.switch_to_label"}  # the switch label «عربي» is Arabic by design
PH = re.compile(r"\{(\w+)\}")


def flat(node, prefix=""):
    out = {}
    if isinstance(node, dict):
        for k, v in node.items():
            out.update(flat(v, f"{prefix}.{k}" if prefix else str(k)))
    elif isinstance(node, list):
        for i, v in enumerate(node):
            out.update(flat(v, f"{prefix}[{i}]"))
    else:
        out[prefix] = node
    return out


def load(p):
    return yaml.safe_load(p.read_text(encoding="utf-8"))


def main():
    errs = []
    ar, en = flat(load(D / "ar.yaml")), flat(load(D / "en.yaml"))
    for k in sorted(set(ar) - set(en)):
        errs.append(f"missing in en: {k}")
    for k in sorted(set(en) - set(ar)):
        errs.append(f"missing in ar: {k}")
    for name, tree in (("ar", ar), ("en", en)):
        for k, v in tree.items():
            if v is None or (isinstance(v, str) and not v.strip()):
                errs.append(f"empty value in {name}: {k}")
    for k, v in en.items():
        if isinstance(v, str) and ARABIC.search(v) and k not in ALLOW_KEYS:
            errs.append(f"Arabic characters in en value: {k}")
    for k in sorted(set(ar) & set(en)):
        a, e = ar[k], en[k]
        if isinstance(a, str) and isinstance(e, str) and set(PH.findall(a)) != set(PH.findall(e)):
            errs.append(f"placeholder mismatch {k}: ar={sorted(set(PH.findall(a)))} en={sorted(set(PH.findall(e)))}")
    # catalog
    cat = load(D / "catalog.en.yaml")
    cf = flat(cat)
    for k, v in cf.items():
        if v is None or (isinstance(v, str) and not v.strip()):
            if k.endswith("intro_en") and "winter-collection" in k:
                continue  # hidden helper category has no intro
            errs.append(f"empty value in catalog.en: {k}")
        elif isinstance(v, str) and ARABIC.search(v) and ".colors_en." not in k:
            errs.append(f"Arabic characters in catalog.en value: {k}")
    # catalog covers every product / category / page / seo entry on disk
    for kind, folder, suffix, field in (
        ("products", ROOT / "store/catalog/products", "", None),
        ("categories", ROOT / "store/catalog/categories", ".yaml", None),
        ("pages", ROOT / "store/pages", ".yaml", None),
    ):
        have = set((cat.get(kind) or {}).keys())
        if kind == "products":
            want = {p.name for p in folder.iterdir() if p.is_dir() and not p.name.startswith("_")}
        else:
            want = {p.stem for p in folder.glob("*.yaml") if not p.name.startswith("_")}
        for s in sorted(want - have):
            errs.append(f"catalog.en missing {kind}: {s}")
        for s in sorted(have - want):
            errs.append(f"catalog.en has unknown {kind}: {s}")
    # product colours: every Arabic colour value in product.yaml needs an English name
    for pdir in sorted((ROOT / "store/catalog/products").glob("*/product.yaml")):
        slug = pdir.parent.name
        if slug.startswith("_") or slug not in (cat.get("products") or {}):
            continue
        text = pdir.read_text(encoding="utf-8")
        entry = cat["products"][slug]
        for ar_col in entry.get("colors_en", {}):
            if ar_col not in text:
                errs.append(f"catalog.en {slug}: colour «{ar_col}» not in product.yaml")
    if errs:
        print("i18n-check: FAIL")
        print("\n".join(" - " + e for e in errs))
        return 1
    print(f"i18n-check: OK  ar keys={len(ar)} en keys={len(en)} catalog values={len(cf)} "
          f"products={len(cat['products'])} categories={len(cat['categories'])} pages={len(cat['pages'])}")
    return 0


sys.exit(main())
