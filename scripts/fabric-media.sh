#!/usr/bin/env bash
# Builds the fabric detail images (WI-28) and the fabric banner (WI-29) from the owner's photos in
# store/brand/assets/fabric/source/. Photo: crop (above the burned-in timestamp/watermark) -> resize
# -> lift only the shadows (masked gamma 1.3) -> light sharpen. Mid-tones and highlights are
# left as shot, so the grey is not changed. Text and layout are rendered by
# headless Chromium with local Cairo -> *-master.png (exact size) -> *.webp.
# The crewneck image (fabric-hoodie-fleece-illustrative) is used only if open point F-2 is "yes".
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/store/brand/assets/fabric/source"; F="$ROOT/store/brand/assets/fonts"
OUT="$ROOT/store/catalog/fabric-details/images"; BAN="$ROOT/store/home/media/banners"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$OUT" "$BAN"

# photo NAME SOURCE CROP SIZE
photo() {
  magick "$SRC/$2.jpeg" -auto-orient -crop "$3" +repage -resize "$4^" -gravity center -extent "$4" \
    \( -clone 0 -gamma 1.3 \) \( -clone 0 -colorspace gray -blur 0x50 -level 8%,50% -negate \) \
    -composite -unsharp 0x0.8+0.5+0.02 -strip "$T/$1.png"
}

# render OUTFILE_BASE W H MAXKB BODY CSS
render() {
  local out=$1 w=$2 h=$3 max=$4
  cat > "$T/page.html" <<HTML
<!doctype html><html lang=${HL:-ar} dir=${HD:-rtl}><head><meta charset=utf-8><style>
@font-face{font-family:C;src:url(file://$F/cairo-400.ttf);font-weight:400}
@font-face{font-family:C;src:url(file://$F/cairo-700.ttf);font-weight:700}
@font-face{font-family:C;src:url(file://$F/cairo-800.ttf);font-weight:800}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${w}px;height:${h}px;overflow:hidden;background:#fff;font-family:C,sans-serif;color:#fff}
img{display:block}
$6
</style></head><body>$5</body></html>
HTML
  chromium --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --force-device-scale-factor=1 --window-size="$w,$h" --screenshot="$T/shot.png" \
    --user-data-dir="$T/prof" "file://$T/page.html" >/dev/null 2>&1
  magick "$T/shot.png" -crop "${w}x${h}+0+0" +repage -strip "$out-master.png"
  local q=82; while :; do
    magick "$out-master.png" -strip -quality $q "$out.webp"
    [ "$(stat -c%s "$out.webp")" -le $((max*1024)) ] || [ $q -le 60 ] && break; q=$((q-6)); done
  echo "${out#$ROOT/}.webp $(magick identify -format '%wx%h' "$out.webp") $(( $(stat -c%s "$out.webp")/1024 ))KB q$q"
}

# ---- source crops (square, above the watermark strip) ----
photo leg    pants-inside-fleece      1100x1100+230+0   1200x1200
photo hem    hoodie-hem-inside-fleece 1100x1100+420+0   1200x1200
photo pocket hoodie-pocket-fleece     1000x1000+100+105 594x594
photo cuff   hoodie-cuff-rib-tag      1050x1050+220+50  594x594
photo ribhem hoodie-pocket-rib-hem    1105x1105+0+0     594x594
photo hood   hoodie-hood-back         1105x1105+300+0   594x594
photo waist  pants-waist-drawstring   1105x1105+90+0    594x594
photo inside pants-waist-inside       1105x1105+240+0   594x594
photo thick  pants-thickness-hand     1105x1105+100+0   594x594
photo folded pants-folded-full        1200x1200+0+230   594x594

# ---- detail images 1200x1200 (skipped with BANNER_LANG=en: that run builds only the English banner copies) ----
if [ "${BANNER_LANG:-ar}" != en ]; then
PILL='.p{position:absolute;right:28px;bottom:28px;background:rgba(17,17,17,.72);font-weight:700;border-radius:999px;line-height:1.5}'
single() { # FILE PHOTO LABEL
  render "$OUT/$1" 1200 1200 500 "<img src=\"$2.png\"><div class=p>$3</div>" "$PILL .p{font-size:46px;padding:12px 40px 14px}"
}
grid() { # FILE (PHOTO LABEL)x4
  local out=$1 body="" ; shift
  while [ $# -gt 0 ]; do body+="<div class=t><img src=\"$1.png\"><div class=p>$2</div></div>"; shift 2; done
  render "$OUT/$out" 1200 1200 500 "<div class=g>$body</div>" \
    "$PILL .g{display:grid;grid-template-columns:594px 594px;gap:12px}.t{position:relative;width:594px;height:594px}.p{right:16px;bottom:16px;font-size:30px;padding:5px 24px 7px}"
}
single fabric-inside-fleece leg "الخامة من جوه: مبطّنة فليس"
single fabric-hoodie-fleece hem "الهودي مبطّن من جوه"
single fabric-hoodie-fleece-illustrative hem "صورة توضيحية للخامة من جوه"
grid details-hoodie pocket "الجيب مبطّن" cuff "أساور رِب" ribhem "ديل رِب" hood "الكابيشون"
grid details-sweatpants waist "وسط أستك ورباط" inside "الوسط مبطّن" thick "خامة تقيلة" folded "قَصّة وايد ليج"

fi
# ---- homepage banner ----
photo bd  pants-inside-fleece      1600x1000+0+0 960x600
photo bm  pants-inside-fleece      1600x930+0+0  900x516
photo c1  hoodie-hem-inside-fleece 900x900+300+150 440x440
photo c2  hoodie-cuff-rib-tag      700x700+600+300 440x440

banner() { # NAME W H PHOTO PW PH C_SIZE C1_X C1_Y C2_X C2_Y AIM_X AIM_Y CSS
  local name=$1 w=$2 h=$3 img=$4 pw=$5 ph=$6 s=$7 x1=$8 y1=$9 x2=${10} y2=${11}
  local half=$((s/2))
  render "$BAN/$name" "$w" "$h" 300 "
<div class=w>
 <div class=txt><h2>$B_H2</h2><p>$B_P</p><div class=btn>$B_BTN</div></div>
 <div class=ph><img src=\"$img.png\">
  <svg width=$pw height=$ph><g stroke=#DC2626 stroke-width=3 fill=none>
   <path d=\"M$((x1+half)),$((y1+half)) L${12},${13}\"/></g>
   <circle cx=${12} cy=${13} r=8 fill=#DC2626 /></svg>
  <div class=c style=\"left:${x1}px;top:${y1}px\"><img src=c1.png><span>$B_C1</span></div>
  <div class=c style=\"left:${x2}px;top:${y2}px\"><img src=c2.png><span>$B_C2</span></div>
 </div>
</div>" "
body{background:#111}
.w{display:flex;width:${w}px;height:${h}px;background:#111}
.ph{position:relative;width:${pw}px;height:${ph}px;flex:none}.ph>svg{position:absolute;left:0;top:0}
.c{position:absolute;width:${s}px;height:${s}px;border:2px solid #fff;box-shadow:0 6px 22px rgba(0,0,0,.45)}
.c img{width:100%;height:100%}
.c span{position:absolute;left:0;right:0;bottom:0;text-align:center;background:rgba(17,17,17,.78);font-weight:700;line-height:1.6}
.txt{display:flex;flex-direction:column;justify-content:center}
h2{font-weight:800;line-height:1.3}p{color:#e5e5e5;font-weight:700}
.btn{background:#DC2626;font-weight:700;border-radius:999px;text-align:center}
${14}"
}
if [ "${BANNER_LANG:-ar}" = en ]; then
  HL=en HD=ltr SFX=-en ALIGN=left B_H2="Heavy melton<br>fleece-lined inside" B_P="Warm and pilling-free — see the details yourself"
  B_BTN="Shop hoodies →" B_C1="Lined inside" B_C2="Rib cuffs"
else
  HL=ar HD=rtl SFX= ALIGN=right B_H2="خامة ميلتون تقيلة<br>مبطّنة من جوه" B_P="دافية ومش بتوبّر — شوف التفاصيل بنفسك"
  B_BTN="تسوّق الهوديز ←" B_C1="مبطّن من جوه" B_C2="أساور رِب"
fi
# RTL: the first child (text) sits on the right, the photo on the left (mirrored in the English copy).
banner fabric-desktop$SFX 1920 600 bd 960 600 230 24 24 706 346 290 300 \
  ".txt{width:960px;padding:0 90px;align-items:flex-start}h2{font-size:64px;margin-bottom:14px}p{font-size:31px;margin-bottom:34px}.btn{font-size:28px;padding:12px 52px}.c span{font-size:23px}"
banner fabric-mobile$SFX 900 850 bm 900 516 240 18 18 642 258 280 290 \
  ".w{flex-direction:column}.ph{order:-1}.txt{flex:1;padding:0 46px;align-items:stretch;text-align:$ALIGN}h2{font-size:52px;margin-bottom:6px}p{font-size:32px;margin-bottom:20px}.btn{font-size:32px;padding:10px 40px 12px}.c span{font-size:28px}"
