#!/bin/bash
# usage: tools/evalp.sh <path> <width> <lang> <js-expression>   (preview URL with the local theme; prints no secrets)
cd "$(dirname "$0")/.."
read -r STORE CODE < <(python3 -I - <<'P'
import json
d=json.load(open('.cli-tokens.json'))[0]; print(d['store_name'], d['token'])
P
)
P="$1"; SEP='?'; [[ "$P" == *\?* ]] && SEP='&'
TUN=$(cat .tunnel-url)
URL="https://${STORE}.myeasyorders.com${P}${SEP}load_theme=${TUN}/theme&code=${CODE}"
shift
node tools/eval.mjs "$URL" "$@" | sed "s/${CODE}/***/g"
