#!/usr/bin/env bash
# Builds the homepage hero slides (WI-05) from the real product photos.
# Each slide = HTML (photos + charcoal text panel, Cairo) rendered by headless Chromium
# -> *-master.png (exact export size) -> *.webp (<= 500 KB).
#
# Sizes follow the live "sharp" theme slider (theme CSS, checked 2026-12-09):
#   desktop  > 768px : .ps-slider-track aspect-ratio 16/7, min-height 420px, object-fit cover -> 1920x840
#   mobile  <= 768px : aspect-ratio 9/14 (mobile_image via <picture>)                       -> 900x1400
#   The transparent header + announcement bar (~92px) sit over the top of the slide, so the top
#   band is plain charcoal (white logo stays readable). Text keeps a side margin for the
#   min-height crop between 769-960px.
# Slides: suits, hoodies, sweatpants (one per category).
# Usage: scripts/hero-slides.sh            (slides 2-3 sublines: pre-3XL text)
#        SIZES_3XL=1 scripts/hero-slides.sh (after WI-11 is live)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/store/home/media/slider"; P="$ROOT/store/catalog/products"; F="$ROOT/store/brand/assets/fonts"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$OUT"

HT=$P/melton-oversized-hoodie-tracksuit/images/melton-oversized-hoodie-tracksuit
CT=$P/melton-crewneck-sweatshirt-tracksuit/images/melton-crewneck-sweatshirt-tracksuit
HO=$P/melton-oversized-hoodie/images/melton-oversized-hoodie
SP=$P/melton-wide-leg-sweatpants/images/melton-wide-leg-sweatpants

SUB2="هودي وسويت شيرت أوفر سايز بألوان كتير تناسب كل ذوق"
SUB3="قَصّة واسعة مريحة، وخامة ميلتون مبطنة ضد الوبر"
if [ "${SIZES_3XL:-0}" = 1 ]; then
  SUB2="هودي وسويت شيرت أوفر سايز، ألوان كتير ومقاسات لحد 3XL"
  SUB3="قَصّة واسعة مريحة، ألوان كتير ومقاسات لحد 3XL"
fi

# render NAME W H MODE(desktop|mobile) KICKER HEADLINE SUB BTN_TEXT BTN_BG BTN_BORDER PHOTO1 POS1 PHOTO2 POS2 PHOTO3 POS3
render() {
  local name=$1 w=$2 h=$3 mode=$4 kicker=$5 head=$6 sub=$7 btn=$8 btnbg=$9 btnborder=${10}; shift 10
  local imgs="" i
  for i in 1 2 3; do imgs+="<div class=ph><img src=\"file://$1\" style=\"object-position:$2\"></div>"; shift 2; done
  local kick=""; [ -n "$kicker" ] && kick="<div class=kick dir=ltr>$kicker</div>"
  cat > "$T/$name.html" <<EOF
<!doctype html><html lang=ar dir=rtl><head><meta charset=utf-8><style>
@font-face{font-family:C;src:url(file://$F/cairo-400.ttf);font-weight:400}
@font-face{font-family:C;src:url(file://$F/cairo-700.ttf);font-weight:700}
@font-face{font-family:C;src:url(file://$F/cairo-800.ttf);font-weight:800}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${w}px;height:${h}px;overflow:hidden;background:#111111;font-family:C,sans-serif;color:#fff}
.s{position:absolute;left:0;right:0;bottom:0;display:flex}
.photos{display:flex;gap:8px;background:#e9e9eb;position:relative}
.ph{flex:1;overflow:hidden}.ph img{width:100%;height:100%;object-fit:cover;display:block}
.photos:before{content:"";position:absolute;left:0;right:0;top:0;height:70px;z-index:1;background:linear-gradient(#111111,#11111100)}
.txt{display:flex;flex-direction:column;justify-content:center;position:relative}
.kick{text-align:right;color:#DC2626;font-weight:800;letter-spacing:.12em;text-transform:uppercase}
h1{font-weight:800;line-height:1.25;text-wrap:balance}
p{color:#d4d4d4;font-weight:400;line-height:1.6;text-wrap:balance}
.btn{align-self:flex-start;background:$btnbg;color:#fff;font-weight:700;border-radius:999px;border:2px solid $btnborder}
/* desktop 1920x840: 110px charcoal band (header), text panel right, photos left */
.desktop .s{top:110px;flex-direction:row}
.desktop .txt{width:860px;padding:0 200px 70px 40px}
.desktop .photos{flex:1}
.desktop .photos:after{content:"";position:absolute;top:0;bottom:0;right:0;width:110px;background:linear-gradient(to left,#111111,#11111100)}
.desktop .kick{font-size:26px;margin-bottom:10px}
.desktop h1{font-size:62px;margin-bottom:18px}
.desktop p{font-size:27px;margin-bottom:40px}
.desktop .btn{font-size:28px;padding:16px 48px}
/* mobile 900x1400: 190px charcoal band (header), photos, text below, room for the dots */
.mobile .s{top:190px;flex-direction:column}
.mobile .photos{height:700px;gap:6px;order:-1}
.mobile .photos:after{content:"";position:absolute;left:0;right:0;bottom:0;height:140px;background:linear-gradient(to top,#111111,#11111100)}
.mobile .txt{flex:1;padding:0 64px 110px;justify-content:flex-start}
.mobile .kick{font-size:30px;margin-bottom:4px}
.mobile h1{font-size:62px;margin-bottom:12px}
.mobile p{font-size:31px;margin-bottom:34px}
.mobile .btn{font-size:34px;padding:18px 44px;align-self:stretch;text-align:center}
</style></head><body class=$mode><div class=s>
<div class=txt>$kick<h1>$head</h1><p>$sub</p><div class=btn>$btn</div></div>
<div class=photos>$imgs</div></div></body></html>
EOF
  chromium --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --force-device-scale-factor=1 --window-size="$w,$h" --screenshot="$T/$name.png" \
    --user-data-dir="$T/prof" "file://$T/$name.html" >/dev/null 2>&1
  magick "$T/$name.png" -crop "${w}x${h}+0+0" +repage -strip "$OUT/$name-master.png"
  local q=86; while :; do
    magick "$OUT/$name-master.png" -strip -quality $q "$OUT/$name.webp"
    [ "$(stat -c%s "$OUT/$name.webp")" -le 512000 ] || [ $q -le 60 ] && break; q=$((q-6)); done
  echo "$OUT/$name.webp $(magick identify -format '%wx%h' "$OUT/$name.webp") $(( $(stat -c%s "$OUT/$name.webp")/1024 ))KB q$q"
}

K1="Redline Winter Drop"; H1="خامة ميلتون تقيلة تعيش معاك"
S1="قَصّة مظبوطة، خامة ميلتون مبطنة ضد الوبر، وتقفيل يليق بيك"
B1="تسوّق الأطقم الكاملة"
H2="هوديز ميلتون"; B2="تسوّق الهوديز"
H3="سويت بانتس ميلتون"; B3="تسوّق السويت بانتس"

for m in desktop mobile; do
  if [ $m = desktop ]; then W=1920 H=840; else W=900 H=1400; fi
  render hero-suits-$m $W $H $m "$K1" "$H1" "$S1" "$B1" "#DC2626" "#DC2626" \
    "$HT-brown-master.jpeg" "50% 0%" "$CT-black-master.jpeg" "50% 0%" "$HT-petrol-master.jpeg" "55% 0%"
  render hero-hoodies-$m $W $H $m "" "$H2" "$SUB2" "$B2" "#111111" "#FFFFFF" \
    "$HO-burgundy-master.jpeg" "50% 0%" "$HO-black-master.jpeg" "50% 0%" "$HO-petrol-master.jpeg" "50% 0%"
  render hero-sweatpants-$m $W $H $m "" "$H3" "$SUB3" "$B3" "#111111" "#FFFFFF" \
    "$SP-black-master.jpeg" "30% 50%" "$SP-cafe-master.jpeg" "50% 60%" "$SP-olive-master.jpeg" "50% 50%"
done
