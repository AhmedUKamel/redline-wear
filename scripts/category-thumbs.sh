#!/usr/bin/env bash
# Builds the category thumbnails (600x600 webp + master png) from the real product photos.
# Each panel = crop of one product photo (W H X Y in source pixels) scaled to the panel size.
# Optional badge (WI-07): `build SLUG LAYOUT --badge "TEXT" PANELS...` draws a red tag (Cairo Bold, white on #DC2626),
# rendered by headless Chromium (correct Arabic shaping) and composited onto the master before export.
# Badge position: the homepage tiles (`.ab-cat-tile`, object-fit: cover, checked 2026-12-10) show only the middle
# 41% of the image height at 1920px (29.5%..70.5%) and crop 5% per side at 768-820px, so the tag sits at the
# top-right of that always-visible area, not in the real image corner.
set -euo pipefail
cd "$(dirname "$0")/../store/catalog"
P=products; OUT=categories/images; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
F="$(cd ../brand/assets/fonts && pwd)"
GAP=6; BG="#e9e9eb"

badge() { # master.png text -> draws the tag onto master.png (1200x1200 transparent overlay)
  cat > "$T/badge.html" <<HTML
<!doctype html><html lang=ar dir=rtl><head><meta charset=utf-8><style>
@font-face{font-family:C;src:url(file://$F/cairo-700.ttf);font-weight:700}
*{margin:0;padding:0}html,body{width:1200px;height:1200px;overflow:hidden;background:transparent}
.b{position:absolute;top:372px;right:84px;height:120px;padding:0 40px;display:flex;align-items:center;
 background:#DC2626;color:#fff;font:700 62px/1 C,sans-serif;border-radius:16px;box-shadow:0 6px 18px rgba(0,0,0,.28)}
</style></head><body><div class=b>$2</div></body></html>
HTML
  chromium --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --default-background-color=00000000 \
    --force-device-scale-factor=1 --window-size=1200,1200 --screenshot="$T/badge.png" \
    --user-data-dir="$T/prof" "file://$T/badge.html" >/dev/null 2>&1
  magick "$1" \( "$T/badge.png" -crop 1200x1200+0+0 +repage \) -compose over -composite "$1"
}

panel() { # src W H X Y PW PH out
  magick "$1" -crop "${2}x${3}+${4}+${5}" +repage -resize "${6}x${7}^" -gravity center -extent "${6}x${7}" "$8"
}
build() { # slug layout(row3|grid4) [--badge TEXT] panels...
  local slug=$1 layout=$2; shift 2; local i=0 files=() btext=""
  if [ "${1:-}" = --badge ]; then btext=$2; shift 2; fi
  if [ "$layout" = row3 ]; then pw=$(( (1200-2*GAP*2)/3 )); ph=1200; else pw=$(( (1200-GAP*2)/2 )); ph=$pw; fi
  while [ $# -gt 0 ]; do panel "$P/$1" "$2" "$3" "$4" "$5" $pw $ph "$T/$i.png"; files+=("$T/$i.png"); i=$((i+1)); shift 5; done
  if [ "$layout" = row3 ]; then
    magick -background "$BG" "${files[0]}" \( -size $((GAP*2))x$ph xc:"$BG" \) "${files[1]}" \( -size $((GAP*2))x$ph xc:"$BG" \) "${files[2]}" +append -resize 1200x1200! "$OUT/$slug-master.png"
  else
    magick -background "$BG" \( "${files[0]}" -size $((GAP*2))x$ph xc:"$BG" "${files[1]}" +append \) \
      \( -size 1200x$((GAP*2)) xc:"$BG" \) \( "${files[2]}" -size $((GAP*2))x$ph xc:"$BG" "${files[3]}" +append \) -append -resize 1200x1200! "$OUT/$slug-master.png"
  fi
  if [ -n "$btext" ]; then badge "$OUT/$slug-master.png" "$btext"; fi
  magick "$OUT/$slug-master.png" -resize 600x600 -strip -quality 85 "$OUT/$slug.webp"
  echo "$OUT/$slug.webp $(magick identify -format '%wx%h' "$OUT/$slug.webp") $(( $(stat -c%s "$OUT/$slug.webp")/1024 ))KB"
}

HT=melton-oversized-hoodie-tracksuit/images/melton-oversized-hoodie-tracksuit
CT=melton-crewneck-sweatshirt-tracksuit/images/melton-crewneck-sweatshirt-tracksuit
HO=melton-oversized-hoodie/images/melton-oversized-hoodie
CS=melton-crewneck-sweatshirt/images/melton-crewneck-sweatshirt
SP=melton-wide-leg-sweatpants/images/melton-wide-leg-sweatpants

# WI-26: no badge on the suits thumbnail any more (the homepage saving banner carries the message)
build melton-tracksuits row3 \
  "$HT-brown-master.jpeg"  480 1440 270 8 \
  "$CT-black-master.jpeg"  400 1200 250 0 \
  "$HT-petrol-master.jpeg" 480 1440 303 8
build melton-hoodies grid4 \
  "$HO-black-master.jpeg"     880 880 10 50 \
  "$HO-burgundy-master.jpeg"  880 880 10 50 \
  "$CS-off-white-master.jpeg" 880 880 10 70 \
  "$HO-petrol-master.jpeg"    880 880 10 50
build melton-sweatpants row3 \
  "$SP-black-master.jpeg"  480 1440 90 8 \
  "$SP-cafe-master.jpeg"   440 1320 260 20 \
  "$SP-olive-master.jpeg"  480 1440 300 8
# Hidden helper category for the homepage grid «تشكيلة الشتاء» (WI-08 section 5): never shown as a tile.
build winter-collection row3 \
  "$HT-olive-master.jpeg"      480 1440 270 8 \
  "$CT-light-grey-master.jpeg" 400 1200 250 0 \
  "$HT-cafe-master.jpeg"       480 1440 270 8
