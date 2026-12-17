#!/usr/bin/env python3
"""Build theme/ from src/. Expands i18n tokens and partials, embeds the language data."""
import html, json, re, shutil, sys, zipfile
from pathlib import Path
import yaml

ROOT = Path(__file__).resolve().parent.parent
I18N = ROOT.parent / 'i18n'
SRC, OUT = ROOT / 'src', ROOT / 'theme'


def flat(d, p=''):
    out = {}
    if isinstance(d, dict):
        for k, v in d.items():
            out.update(flat(v, f'{p}.{k}' if p else str(k)))
    elif isinstance(d, list):
        for i, v in enumerate(d):
            out.update(flat(v, f'{p}.{i}'))
    else:
        out[p] = str(d)
    return out


AR = yaml.safe_load(open(I18N / 'ar.yaml', encoding='utf-8'))
EN = yaml.safe_load(open(I18N / 'en.yaml', encoding='utf-8'))
CAT = yaml.safe_load(open(I18N / 'catalog.en.yaml', encoding='utf-8'))
FA, FE = flat(AR), flat(EN)
PHONE = FA['contact.phone']
REMOTE = yaml.safe_load(open(ROOT.parent.parent / 'brand' / 'assets' / 'video' / 'remote-urls.yaml', encoding='utf-8'))


_sc = yaml.safe_load(open(ROOT.parent.parent / 'catalog' / 'size-charts' / 'size-charts.yaml', encoding='utf-8'))['charts']
SIZES = {k: [[r[0], r[1], r[2]] for r in v['rows']] for k, v in _sc.items()}


def val(key, lang):
    v = (FA if lang == 'ar' else FE).get(key)
    if v is None:
        sys.exit(f'missing i18n key: {key}')
    return v.replace('{phone}', PHONE).replace('{year}', '{{ year }}')


def esc(s):
    return html.escape(s, quote=True)


PARTIALS = {p.stem: p.read_text(encoding='utf-8') for p in (SRC / 'partials').glob('*.liquid')}


def expand(text):
    def _u(m):
        if m.group(1) not in REMOTE:
            sys.exit(f'missing remote url: {m.group(1)}')
        return REMOTE[m.group(1)]
    for _ in range(3):
        text = re.sub(r'\{\{inc:([\w-]+)\}\}', lambda m: PARTIALS[m.group(1)], text)
    text = re.sub(r'\{\{u:([\w./-]+)\}\}', _u, text)
    text = re.sub(r'\{\{t:([\w.]+)\}\}',
                  lambda m: f'<span data-l="ar">{html.escape(val(m.group(1),"ar"),quote=False)}</span>'
                            f'<span data-l="en">{html.escape(val(m.group(1),"en"),quote=False)}</span>', text)
    for tok, attr, js in (('ta', 'aria-label', 'data-t-aria'), ('tp', 'placeholder', 'data-t-ph'),
                          ('tt', 'title', 'data-t-title'), ('talt', 'alt', 'data-t-alt')):
        text = re.sub(r'\{\{' + tok + r':([\w.]+)\}\}',
                      lambda m, a=attr, j=js: f'{a}="{esc(val(m.group(1),"ar"))}" {j}="{m.group(1)}"', text)
    text = re.sub(r'\{\{ar:([\w.]+)\}\}', lambda m: html.escape(val(m.group(1), 'ar'), quote=False), text)
    text = re.sub(r'\{\{en:([\w.]+)\}\}', lambda m: html.escape(val(m.group(1), 'en'), quote=False), text)
    return text


def catalog_js():
    cats = {k: v.get('name_en', '') for k, v in CAT.get('categories', {}).items()}
    prods, colors = {}, {}
    for slug, p in CAT.get('products', {}).items():
        prods[slug] = {'name': p.get('name_en', ''), 'sub': p.get('subtitle_en', ''), 'desc': p.get('description_en', '')}
        colors.update(p.get('colors_en') or {})
    return cats, prods, colors


def plat_js():
    cat_root = ROOT.parent.parent / 'catalog'
    strings = dict(yaml.safe_load(open(I18N / 'platform.en.yaml', encoding='utf-8'))['strings'])
    for slug, p in CAT.get('products', {}).items():
        f = cat_root / 'products' / slug / 'product.yaml'
        if f.exists() and p.get('name_en'):
            strings[yaml.safe_load(open(f, encoding='utf-8'))['name'].strip()] = p['name_en']
    intro = {}
    for slug, c in CAT.get('categories', {}).items():
        f = cat_root / 'categories' / (slug + '.yaml')
        if f.exists() and c.get('name_en'):
            strings[yaml.safe_load(open(f, encoding='utf-8'))['name'].strip()] = c['name_en']
        intro[slug] = (c.get('intro_en') or '').strip()
    pages = {}
    for slug, pg in CAT.get('pages', {}).items():
        f = ROOT.parent.parent / 'pages' / (slug + '.yaml')
        if f.exists():
            strings[yaml.safe_load(open(f, encoding='utf-8'))['title'].strip()] = pg.get('title_en', '')
        pages[slug] = (pg.get('body_en') or '').strip()
    strings['RED Line | هوديز وسويت بانتس وسوتس ميلتون في مصر'] = CAT['seo']['site']['title_en']
    return {'s': strings, 'intro': intro, 'pages': pages}


def build():
    # build into a temp dir, then sync into theme/ in place so the live dev preview never sees a missing dir
    final, OUT_ = OUT, ROOT / '.build-tmp'
    if OUT_.exists():
        shutil.rmtree(OUT_)
    OUT_.mkdir()
    out = OUT_
    for f in SRC.rglob('*'):
        if f.is_dir() or 'partials' in f.parts:
            continue
        rel = f.relative_to(SRC)
        dst = out / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        txt = f.read_text(encoding='utf-8')
        if f.suffix in ('.liquid', '.css', '.json', '.js'):
            txt = expand(txt)
        if rel.as_posix() == 'script.js':
            cats, prods, colors = catalog_js()
            data = {'ar': FA, 'en': FE}
            txt = txt.replace('/*RL_DATA*/', 'window.RL_I18N=%s;window.RL_CAT=%s;window.RL_PROD=%s;window.RL_COLORS=%s;window.RL_SIZES=%s;window.RL_PLAT=%s;' % tuple(
                json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in (data, cats, prods, colors, SIZES, plat_js())))
        if f.suffix == '.json':
            json.loads(txt)
        dst.write_text(txt, encoding='utf-8')
    final.mkdir(exist_ok=True)
    keep = set()
    for f in OUT_.rglob('*'):
        if f.is_file():
            rel = f.relative_to(OUT_)
            keep.add(rel.as_posix())
            d = final / rel
            d.parent.mkdir(parents=True, exist_ok=True)
            if not d.exists() or d.read_bytes() != f.read_bytes():
                shutil.copyfile(f, d)
    for f in list(final.rglob('*')):
        if f.is_file() and f.relative_to(final).as_posix() not in keep:
            f.unlink()
    shutil.rmtree(OUT_)
    print('built', len(keep), 'files')


def zip_theme():
    (ROOT / 'dist').mkdir(exist_ok=True)
    z = ROOT / 'dist' / 'redline-theme.zip'
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
        for f in sorted(OUT.rglob('*')):
            if f.is_file() and f.relative_to(OUT).as_posix() not in ('config.json', 'theme-data.json'):
                zf.write(f, f.relative_to(OUT).as_posix())
    print('zip', z)


if __name__ == '__main__':
    build()
    if '--zip' in sys.argv:
        zip_theme()
