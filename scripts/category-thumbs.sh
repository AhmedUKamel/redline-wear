#!/usr/bin/env bash
# Builds the category thumbnails (600x600 webp + master png) from the real product photos.
# Each panel = crop of one product photo (W H X Y in source pixels) scaled to the panel size.
set -euo pipefail
cd "$(dirname "$0")/../store/catalog"
P=products; OUT=categories/images; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
GAP=6; BG="#e9e9eb"

panel() { # src W H X Y PW PH out
  magick "$1" -crop "${2}x${3}+${4}+${5}" +repage -resize "${6}x${7}^" -gravity center -extent "${6}x${7}" "$8"
}
build() { # slug layout(row3|grid4) panels...
  local slug=$1 layout=$2; shift 2; local i=0 files=()
  if [ "$layout" = row3 ]; then pw=$(( (1200-2*GAP*2)/3 )); ph=1200; else pw=$(( (1200-GAP*2)/2 )); ph=$pw; fi
  while [ $# -gt 0 ]; do panel "$P/$1" "$2" "$3" "$4" "$5" $pw $ph "$T/$i.png"; files+=("$T/$i.png"); i=$((i+1)); shift 5; done
  if [ "$layout" = row3 ]; then
    magick -background "$BG" "${files[0]}" \( -size $((GAP*2))x$ph xc:"$BG" \) "${files[1]}" \( -size $((GAP*2))x$ph xc:"$BG" \) "${files[2]}" +append -resize 1200x1200! "$OUT/$slug-master.png"
  else
    magick -background "$BG" \( "${files[0]}" -size $((GAP*2))x$ph xc:"$BG" "${files[1]}" +append \) \
      \( -size 1200x$((GAP*2)) xc:"$BG" \) \( "${files[2]}" -size $((GAP*2))x$ph xc:"$BG" "${files[3]}" +append \) -append -resize 1200x1200! "$OUT/$slug-master.png"
  fi
  magick "$OUT/$slug-master.png" -resize 600x600 -strip -quality 85 "$OUT/$slug.webp"
  echo "$OUT/$slug.webp $(magick identify -format '%wx%h' "$OUT/$slug.webp") $(( $(stat -c%s "$OUT/$slug.webp")/1024 ))KB"
}

HT=melton-oversized-hoodie-tracksuit/images/melton-oversized-hoodie-tracksuit
CT=melton-crewneck-sweatshirt-tracksuit/images/melton-crewneck-sweatshirt-tracksuit
HO=melton-oversized-hoodie/images/melton-oversized-hoodie
CS=melton-crewneck-sweatshirt/images/melton-crewneck-sweatshirt
SP=melton-wide-leg-sweatpants/images/melton-wide-leg-sweatpants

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
