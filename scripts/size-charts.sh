#!/usr/bin/env bash
# Builds the 3 size-chart images (WI-23) from store/catalog/size-charts/size-charts.yaml.
# One template for all charts: charcoal #111111, red #DC2626 accents, Cairo, white RED Line logo,
# flat garment drawing with the measured lines, 2 note pills, full-width table (red header row,
# red size column). Rendered by headless Chromium -> *-master.png (1200x1200) -> *.webp.
# Square 1:1 like the product photos, so the gallery does not jump between images.
# Usage: scripts/size-charts.sh [key...]   (default: hoodie crewneck sweatpants)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIR="$ROOT/store/catalog/size-charts"; OUT="$DIR/images"
F="$ROOT/store/brand/assets/fonts"; LOGO="$ROOT/store/brand/assets/logo/redline-logo-light-master.png"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$OUT"
KEYS=("$@"); [ ${#KEYS[@]} -gt 0 ] || KEYS=(hoodie crewneck sweatpants)

python3 -I - "$DIR/size-charts.yaml" "$T" "$F" "$LOGO" "${KEYS[@]}" <<'PY'
import sys, yaml, html
src, tmp, fonts, logo, *keys = sys.argv[1:]
charts = yaml.safe_load(open(src))["charts"]
e = html.escape

# Garment drawings, viewBox 0 0 400 400. Body fill + outline, then dashed measure lines with labels.
TOP_BODY = ('<path class=g d="M120,88 L72,120 L36,312 L78,324 L110,190 Z"/>'
            '<path class=g d="M280,88 L328,120 L364,312 L322,324 L290,190 Z"/>'
            '<path class="g rib" d="M36,312 L78,324 L73,346 L31,334 Z"/><path class="g rib" d="M364,312 L322,324 L327,346 L369,334 Z"/>'
            '<path class=g d="M120,88 Q200,74 280,88 L292,176 L292,326 L108,326 L108,176 Z"/>'
            '<rect class="g rib" x=108 y=326 width=184 height=24 rx=3 />'
            '<path class=seam d="M112,182 L120,88 M288,182 L280,88"/>')
G = {
 "hoodie": TOP_BODY +
   '<path class=g d="M146,94 Q136,26 200,18 Q264,26 254,94 Q228,114 200,116 Q172,114 146,94 Z"/>'
   '<path class=in d="M164,92 Q168,48 200,44 Q232,48 236,92 Q218,106 200,107 Q182,106 164,92 Z"/>'
   '<path class=cord d="M190,110 L187,164 M210,110 L213,164"/>'
   '<path class=g d="M142,248 L258,248 L276,318 L124,318 Z"/><path class=seam d="M142,248 L124,318 M258,248 L276,318"/>',
 "crewneck": TOP_BODY +
   '<path class="g rib" d="M156,84 Q200,74 244,84 Q236,112 200,114 Q164,112 156,84 Z"/>'
   '<path class=in d="M168,86 Q200,80 232,86 Q226,102 200,103 Q174,102 168,86 Z"/>',
 "sweatpants":
   '<path class=g d="M118,62 L282,62 L304,376 L214,376 L200,150 L186,376 L96,376 Z"/>'
   '<rect class="g rib" x=118 y=30 width=164 height=32 rx=4 />'
   '<path class=cord d="M194,46 L188,92 M206,46 L212,92"/>'
   '<path class=seam d="M200,62 L200,150 M128,72 Q150,110 132,140 M272,72 Q250,110 268,140 M150,90 L141,370 M250,90 L259,370"/>',
}
# measure lines: (x1,y1,x2,y2,label,label_x,label_y,vertical)
M = {
 "hoodie":     [(112,190,288,190,"العرض",200,172,False), (156,96,156,346,"الطول",136,268,True)],
 "crewneck":   [(112,190,288,190,"العرض",200,172,False), (156,92,156,346,"الطول",136,268,True)],
 "sweatpants": [(118,46,282,46,"عرض الوسط",200,14,False), (66,32,66,376,"الطول",40,210,True)],
}
ICON_TAPE = ('<svg viewBox="0 0 48 48" width=40 height=40><rect x=6 y=14 width=36 height=20 rx=4 fill=none stroke=#fff stroke-width=3 />'
             '<path d="M12,34 v-7 M18,34 v-4 M24,34 v-7 M30,34 v-4 M36,34 v-7" stroke=#fff stroke-width=2.5 /></svg>')
ICON_EXC = '<span class=exc>!</span>'

def measures(k):
    out = []
    for x1,y1,x2,y2,lab,lx,ly,vert in M[k]:
        out.append(f'<line class=mz x1={x1} y1={y1} x2={x2} y2={y2} marker-start="url(#a)" marker-end="url(#a)"/>')
        rot = f' transform="rotate(-90 {lx} {ly})"' if vert else ''
        out.append(f'<text class=lab x={lx} y={ly}{rot} text-anchor=middle dominant-baseline=middle>{e(lab)}</text>')
    return "".join(out)

for k in keys:
    c = charts[k]
    head = "".join(f"<th>{e(h)}</th>" for h in c["columns"])
    body = "".join("<tr>" + f"<td class=sz>{e(str(r[0]))}</td><td>{r[1]} سم</td><td>{r[2]} سم</td><td class=w>{e(r[3])}</td>" + "</tr>" for r in c["rows"])
    notes = "".join(f'<div class=pill><div class=ic>{ic}</div><div class=bar></div><div>{e(n)}</div></div>'
                    for ic, n in zip([ICON_TAPE, ICON_EXC], c["notes"]))
    svg = (f'<svg class=gm viewBox="0 0 400 400"><defs><marker id=a viewBox="0 0 10 10" refX=5 refY=5 markerWidth=5 markerHeight=5 orient=auto-start-reverse>'
           f'<path d="M0,0 L10,5 L0,10 Z" fill=#fff /></marker></defs>{G[c["garment"]]}{measures(c["garment"])}</svg>')
    open(f"{tmp}/{k}.html", "w").write(f"""<!doctype html><html lang=ar dir=rtl><head><meta charset=utf-8><style>
@font-face{{font-family:C;src:url(file://{fonts}/cairo-400.ttf);font-weight:400}}
@font-face{{font-family:C;src:url(file://{fonts}/cairo-700.ttf);font-weight:700}}
@font-face{{font-family:C;src:url(file://{fonts}/cairo-800.ttf);font-weight:800}}
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1200px;height:1200px;overflow:hidden;font-family:C,sans-serif;color:#fff;
 background:repeating-linear-gradient(135deg,#111111 0 90px,#151515 90px 180px)}}
.clip{{position:fixed;inset:0;overflow:hidden}}
.cor{{position:absolute;width:420px;height:34px;background:#DC2626;transform:rotate(-40deg)}}
.cor.a{{top:-14px;left:-190px}} .cor.a2{{top:40px;left:-214px;height:9px;background:#fff;opacity:.85}}
.cor.b{{bottom:-14px;right:-190px}} .cor.b2{{bottom:40px;right:-214px;height:9px;background:#fff;opacity:.85}}
.wrap{{position:fixed;inset:44px 60px 48px}}
.top{{height:150px}} .row1{{display:flex;justify-content:space-between;align-items:center;height:44px}}
.kick{{color:#DC2626;font-weight:800;letter-spacing:.14em;font-size:24px;direction:ltr;text-align:right}}
h1{{font-weight:800;font-size:74px;line-height:1.3;margin-top:4px;white-space:nowrap}} h1 span{{color:#DC2626}}
.logo{{height:40px}}
.div{{display:flex;align-items:center;gap:14px;margin:6px 0 18px}} .div i{{flex:1;height:3px;background:#3a3a3a}} .div b{{width:16px;height:16px;border-radius:50%;background:#DC2626}}
.mid{{display:flex;align-items:center;gap:30px;height:330px}}
.gm{{width:350px;height:350px;flex:none;order:2}}
.g{{fill:#333337;stroke:#a1a1aa;stroke-width:2.2;stroke-linejoin:round}} .rib{{fill:#2a2a2e}}
.in{{fill:#141416;stroke:#8a8a90;stroke-width:1.5}} .seam{{fill:none;stroke:#55555b;stroke-width:1.6;stroke-dasharray:3 4}}
.cord{{stroke:#c9c9cf;stroke-width:3;stroke-linecap:round}}
.mz{{stroke:#fff;stroke-width:3;stroke-dasharray:9 7}}
.lab{{font:700 26px C,sans-serif;fill:#fff;paint-order:stroke;stroke:#111111;stroke-width:6px}}
.notes{{flex:1;display:flex;flex-direction:column;gap:22px}}
.pill{{display:flex;align-items:center;gap:20px;height:96px;padding:0 26px;border:3px solid #DC2626;border-radius:999px;background:#0b0b0b;font-size:30px;font-weight:700}}
.ic{{width:58px;height:58px;border-radius:50%;background:#DC2626;display:flex;align-items:center;justify-content:center;flex:none}}
.exc{{font-size:40px;font-weight:800;line-height:1}} .bar{{width:4px;height:48px;background:#DC2626;flex:none}}
table{{width:100%;margin-top:30px;border-collapse:separate;border-spacing:0;background:#fff;color:#111111;border-radius:22px;overflow:hidden;table-layout:fixed}}
th,td{{text-align:center;border-left:2px solid #d4d4d8;border-top:2px solid #d4d4d8}} th:last-child,td:last-child{{border-left:0}}
th{{background:#DC2626;color:#fff;font-size:34px;font-weight:800;height:84px;border-top:0;border-left-color:#ef6060}}
td{{font-size:36px;font-weight:700;height:{460 // len(c["rows"])}px}} td.w{{font-size:31px}}
td.sz{{background:#DC2626;color:#fff;font-size:42px;font-weight:800;direction:ltr;border-top-color:#ef6060;border-left-color:#ef6060}}
col.s{{width:19%}} col.w{{width:37%}}
</style></head><body><div class=clip><div class="cor a"></div><div class="cor a2"></div><div class="cor b"></div><div class="cor b2"></div></div>
<div class=wrap>
<div class=top><div class=row1><div class=kick>{e(c["kicker"])}</div><img class=logo src="file://{logo}"></div>
<h1>جدول مقاسات <span>{e(c["title_word"])}</span></h1></div>
<div class=div><i></i><b></b><i></i></div>
<div class=mid>{svg}<div class=notes>{notes}</div></div>
<table><colgroup><col class=s><col><col><col class=w></colgroup><tr>{head}</tr>{body}</table>
</div></body></html>""")
PY

for k in "${KEYS[@]}"; do
  name="size-chart-$k"
  chromium --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --force-device-scale-factor=1 --window-size=1200,1200 --screenshot="$T/$k.png" \
    --user-data-dir="$T/prof" "file://$T/$k.html" >/dev/null 2>&1
  magick "$T/$k.png" -crop 1200x1200+0+0 +repage -strip "$OUT/$name-master.png"
  magick "$OUT/$name-master.png" -strip -quality 88 "$OUT/$name.webp"
  echo "$OUT/$name.webp $(magick identify -format '%wx%h' "$OUT/$name.webp") $(( $(stat -c%s "$OUT/$name.webp")/1024 ))KB"
done
