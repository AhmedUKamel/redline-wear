#!/usr/bin/env bash
# Builds the homepage banners (WI-08) from the real product photos.
# Each banner = HTML (photos + charcoal text panel, Cairo) rendered by headless Chromium
# -> *-master.png (exact export size) -> *.webp (<= 300 KB).
#
# The Home Builder "banner" section is drawn by the platform, not the sharp theme (storefront chunk 9039,
# checked 2026-12-10): one <img> at full container width, height from the image ratio (no crop),
# mobile_image via <picture> at <= 425px, alt is always "banner", link = category page.
# So any ratio works; desktop follows media-specs banner 1920x600, mobile is 900x850.
# Banners: suits-saving (section 4a). BANNER_LANG=en builds the English copies (*-en.*, LTR) for the «redline» theme.
# Saving math must stay true (spec WI-08): 849 + 790 = 1,639 -> 1,299 (340); 790 + 790 = 1,580 -> 1,249 (331).
# If a price changes, update the texts below and rebuild.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/store/home/media/banners"; P="$ROOT/store/catalog/products"; F="$ROOT/store/brand/assets/fonts"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$OUT"

HT=$P/melton-oversized-hoodie-tracksuit/images/melton-oversized-hoodie-tracksuit
CT=$P/melton-crewneck-sweatshirt-tracksuit/images/melton-crewneck-sweatshirt-tracksuit

# render NAME W H MODE(desktop|mobile) HEADLINE SUB NOTE BTN PHOTO1 POS1 PHOTO2 POS2 PHOTO3 POS3
render() {
  local name=$1 w=$2 h=$3 mode=$4 head=$5 sub=$6 note=$7 btn=$8; shift 8
  local imgs="" i
  for i in 1 2 3; do imgs+="<div class=ph><img src=\"file://$1\" style=\"object-position:$2\"></div>"; shift 2; done
  cat > "$T/$name.html" <<EOF
<!doctype html><html lang=$HL dir=$HD><head><meta charset=utf-8><style>
@font-face{font-family:C;src:url(file://$F/cairo-400.ttf);font-weight:400}
@font-face{font-family:C;src:url(file://$F/cairo-700.ttf);font-weight:700}
@font-face{font-family:C;src:url(file://$F/cairo-800.ttf);font-weight:800}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${w}px;height:${h}px;overflow:hidden;background:#111111;font-family:C,sans-serif;color:#fff}
.s{position:absolute;inset:0;display:flex}
.photos{display:flex;gap:8px;background:#e9e9eb;position:relative}
.ph{flex:1;overflow:hidden}.ph img{width:100%;height:100%;object-fit:cover;display:block}
.txt{display:flex;flex-direction:column;justify-content:center;position:relative}
.tag{align-self:flex-start;background:#DC2626;color:#fff;font-weight:800;border-radius:6px}
h2{font-weight:800;line-height:1.25;text-wrap:balance}
h2 b{color:#DC2626;font-weight:800}
p{color:#e5e5e5;font-weight:700;line-height:1.5;text-wrap:balance}
.note{color:#a3a3a3;font-weight:400;line-height:1.5}
.btn{align-self:flex-start;background:#DC2626;color:#fff;font-weight:700;border-radius:999px;border:2px solid #DC2626}
/* desktop 1920x600: text panel right, photos left */
.desktop .s{flex-direction:row}
.desktop .txt{width:900px;padding:0 120px 0 60px}
.desktop .photos{flex:1}
.desktop .photos:after{content:"";position:absolute;top:0;bottom:0;inset-inline-start:0;width:110px;background:linear-gradient(to $GRAD,#111111,#11111100)}
.desktop .tag{font-size:24px;padding:4px 18px;margin-bottom:14px}
.desktop h2{font-size:58px;margin-bottom:10px}
.desktop p{font-size:30px;margin-bottom:10px}
.desktop .note{font-size:24px;margin-bottom:28px}
.desktop .btn{font-size:26px;padding:12px 44px}
/* mobile 900x850: photos on top, text below */
.mobile .s{flex-direction:column}
.mobile .photos{height:380px;gap:6px;order:-1}
.mobile .photos:after{content:"";position:absolute;left:0;right:0;bottom:0;height:110px;background:linear-gradient(to top,#111111,#11111100)}
.mobile .txt{flex:1;padding:0 56px 44px;justify-content:flex-start}
.mobile .tag{font-size:28px;padding:4px 18px;margin-bottom:10px}
.mobile h2{font-size:60px;margin-bottom:6px}
.mobile p{font-size:36px;margin-bottom:8px}
.mobile .note{font-size:31px;margin-bottom:22px;color:#c4c4c4}
.mobile .btn{font-size:32px;padding:12px 40px;align-self:stretch;text-align:center}
</style></head><body class=$mode><div class=s>
<div class=txt><div class=tag>$TAG</div><h2>$head</h2><p>$sub</p><div class=note>$note</div><div class=btn>$btn</div></div>
<div class=photos>$imgs</div></div></body></html>
EOF
  chromium --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --force-device-scale-factor=1 --window-size="$w,$h" --screenshot="$T/$name.png" \
    --user-data-dir="$T/prof" "file://$T/$name.html" >/dev/null 2>&1
  magick "$T/$name.png" -crop "${w}x${h}+0+0" +repage -strip "$OUT/$name-master.png"
  local q=86; while :; do
    magick "$OUT/$name-master.png" -strip -quality $q "$OUT/$name.webp"
    [ "$(stat -c%s "$OUT/$name.webp")" -le 307200 ] || [ $q -le 60 ] && break; q=$((q-6)); done
  echo "$OUT/$name.webp $(magick identify -format '%wx%h' "$OUT/$name.webp") $(( $(stat -c%s "$OUT/$name.webp")/1024 ))KB q$q"
}

if [ "${BANNER_LANG:-ar}" = en ]; then
  HL=en HD=ltr GRAD=right SFX=-en TAG="Best value"
  HEAD="The full set, <b>for less</b>"
  SUB="Save up to EGP 340 vs. buying the pieces separately"
  NOTE="Hoodie set EGP 1,299 instead of 1,639 for both pieces<br>Sweatshirt set EGP 1,249 instead of 1,580 for both pieces"
  BTN="Shop full sets"
else
  HL=ar HD=rtl GRAD=left SFX= TAG="الأكثر توفيرًا"
  HEAD="الطقم الكامل <b>أوفر</b>"
  SUB="وفّر لحد 340 ج.م عن شراء القطع منفصلة"
  NOTE="طقم الهودي 1,299 ج.م بدل 1,639 للقطعتين منفصلين<br>طقم السويت شيرت 1,249 ج.م بدل 1,580 للقطعتين منفصلين"
  BTN="تسوّق الأطقم الكاملة"
fi

for m in desktop mobile; do
  if [ $m = desktop ]; then W=1920 H=600; else W=900 H=850; fi
  render suits-saving-$m$SFX $W $H $m "$HEAD" "$SUB" "$NOTE" "$BTN" \
    "$HT-cafe-master.jpeg" "50% 15%" "$CT-light-grey-master.jpeg" "50% 15%" "$HT-olive-master.jpeg" "50% 15%"
done
