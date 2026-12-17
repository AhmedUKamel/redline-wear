#!/usr/bin/env bash
# Rebuilds the web video set from store/brand/assets/video/videos.yaml (WI-36).
# Needs: ffmpeg, ffprobe, ImageMagick (magick), python3 + PyYAML. Local only: no network, no API.
# Reads  store/brand/assets/video/source/redline-NN.mov (gitignored, never modified)
# kind loop-desktop = 1920-wide landscape hero crop (crop, hqdn3d, lanczos upscale, unsharp; see videos.yaml)
# kind loop-hd = 1080x1920 desktop copies (web/loops-hd/), posters may set max_kb/quality (HD posters: q85).
# Writes store/brand/assets/video/web/{loops,gallery,posters,stills}/ and stills-master/ (png masters, gitignored).
# Usage: scripts/video-media.sh [id-or-name ...]   (no args = everything)
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
V="$ROOT/store/brand/assets/video"
SRC="$V/source"; CUT="$V/videos.yaml"; MASTER="$V/stills-master"
ONLY=" $* "
want() { [ "$ONLY" = "  " ] || [[ "$ONLY" == *" $1 "* ]]; }
for t in ffmpeg ffprobe magick python3; do command -v "$t" >/dev/null || { echo "missing: $t" >&2; exit 1; }; done
python3 -c 'import yaml' || { echo "missing: PyYAML" >&2; exit 1; }
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT
FF=(ffmpeg -v error -y -nostdin)
ENC=(-c:v libx264 -profile:v high -level 4.0 -preset slow -pix_fmt yuv420p -r 30 -an -map_metadata -1
     -fflags +bitexact -flags:v +bitexact -movflags +faststart)

# manifest: TSV lines from the yaml
python3 - "$CUT" > "$WORK/manifest.tsv" <<'PY'
import sys, yaml
d = yaml.safe_load(open(sys.argv[1])); df = d["defaults"]
for v in d["videos"]:
    k = v["kind"]; c = df[k]
    print("\t".join(map(str, ["video", v["id"], k, v["source"], v["in"], v["out"], v["output"],
          v.get("crf", c["crf"]), v.get("max_mb", c["max_mb"]), v.get("xfade", c["xfade"]), c.get("scale", "720:1280"), v.get("crop", "") or "-", c.get("pre", "") or "-", c.get("post", "") or "-"])))
for p in d["posters"]:
    print("\t".join(map(str, ["poster", p["of"], p["output"], p.get("max_kb", df["poster"]["max_kb"]), p.get("quality", 80)])))
for s in d["stills"]:
    print("\t".join(map(str, ["still", s["name"], s["source"], s["at"], s.get("y", df["still"]["y"]),
          s.get("quality", df["still"]["quality"])])))
PY

size_bytes() { stat -c %s "$1"; }
declare -A VOUT   # video id -> output file
REPORT=()

while IFS=$'\t' read -r kind a b c d e f g h i j kcrop kpre kpost; do
  case "$kind" in
  video)
    id=$a k=$b src=$c tin=$d tout=$e out="$V/$f" crf=$g maxmb=$h xf=$i scl=$j
    VOUT[$id]="$out"
    want "$id" || continue
    mkdir -p "$(dirname "$out")"
    dur=$(python3 -c "print(round($tout-$tin,3))")
    if python3 -c "import sys; sys.exit(0 if float('$xf')>0 else 1)"; then
      # seamless loop: end of the cut dissolves into its own first xf seconds; the file restarts without a jump
      lena=$(python3 -c "print(round($dur-$xf,3))")
      off=$(python3 -c "print(round($lena-$xf,3))")
      FC="[0:v]trim=start=$xf:end=$dur,setpts=PTS-STARTPTS[a];[0:v]trim=start=0:end=$xf,setpts=PTS-STARTPTS[b];[a][b]xfade=transition=fade:duration=$xf:offset=$off,scale=$scl:flags=lanczos,fps=30,format=yuv420p[v]"
    else
      FC="[0:v]trim=start=0:end=$dur,setpts=PTS-STARTPTS,scale=$scl:flags=lanczos,fps=30,format=yuv420p[v]"
    fi
    # optional crop + light denoise before the scale, sharpen after it (kind loop-desktop)
    PRE=""; [ "$kcrop" = "-" ] || PRE="crop=$kcrop,"; [ "$kpre" = "-" ] || PRE="$PRE$kpre,"
    POST=""; [ "$kpost" = "-" ] || POST=",$kpost"
    FC="${FC//\[0:v\]trim/[0:v]${PRE}trim}"
    FC="${FC//flags=lanczos,fps=30/flags=lanczos${POST},fps=30}"
    limit=$(python3 -c "print(int($maxmb*1024*1024))")
    while :; do
      "${FF[@]}" -ss "$tin" -t "$dur" -i "$SRC/$src" -filter_complex "$FC" -map "[v]" "${ENC[@]}" -crf "$crf" "$out"
      sz=$(size_bytes "$out")
      [ "$sz" -le "$limit" ] && break
      crf=$((crf+1)); [ "$crf" -le 32 ] || { echo "WARN $id still over $maxmb MB at CRF 32" >&2; break; }
    done
    REPORT+=("$f crf=$crf $(python3 -c "print(round($sz/1048576,2))") MB $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out" | cut -c1-5)s")
    ;;
  poster)
    id=$a out="$V/$b" maxkb=$c q=$d
    want "$id" || [ "$ONLY" = "  " ] || continue
    mkdir -p "$(dirname "$out")"
    "${FF[@]}" -i "${VOUT[$id]}" -frames:v 1 "$WORK/poster.png"
    while :; do
      magick "$WORK/poster.png" -strip -quality $q -define webp:method=6 "$out"
      [ "$(size_bytes "$out")" -le $((maxkb*1024)) ] && break
      q=$((q-5)); [ $q -ge 30 ] || { echo "WARN poster $b over limit" >&2; break; }
    done
    REPORT+=("$b q=$q $(python3 -c "print(round($(size_bytes "$out")/1024,1))") KB")
    ;;
  still)
    name=$a src=$b at=$c y=$d q=$e
    want "$name" || continue
    mkdir -p "$V/web/stills" "$MASTER"
    cand="$WORK/cand-$name"; mkdir -p "$cand"
    start=$(python3 -c "print(max(0,round($at-0.3,3)))")
    "${FF[@]}" -ss "$start" -t 0.6 -i "$SRC/$src" -vf "crop=1080:1350:0:$y" -start_number 0 "$cand/f%02d.png"
    best=""; bs=-1
    for f in "$cand"/*.png; do
      s=$(magick "$f" -colorspace Gray -define convolve:scale='!' -morphology Convolve Laplacian:0 -format '%[fx:standard_deviation*100000]' info:)
      if python3 -c "import sys; sys.exit(0 if float('$s')>float('$bs') else 1)"; then bs=$s; best=$f; fi
    done
    cp "$best" "$MASTER/$name.png"
    magick "$best" -strip -quality "$q" -define webp:method=6 "$V/web/stills/$name.webp"
    REPORT+=("stills/$name.webp $(python3 -c "print(round($(size_bytes "$V/web/stills/$name.webp")/1024,1))") KB")
    ;;
  esac
done < "$WORK/manifest.tsv"
printf '%s\n' "${REPORT[@]}"
echo "total web: $(du -sh "$V/web" | cut -f1)"
