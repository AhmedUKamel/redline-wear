# Load .env into the current shell without printing anything: `source scripts/env.sh` from the repo root.
# Values are read as plain text (never executed), surrounding quotes are dropped, and a "Bearer " prefix on
# EASYORDERS_DASHBOARD_TOKEN is removed, so a value with spaces cannot run as a command or end up in the output.
_rl_env="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")/.." && pwd)/.env"
if [ -r "$_rl_env" ]; then
  while IFS= read -r _rl_line || [ -n "$_rl_line" ]; do
    case "$_rl_line" in ''|'#'*) continue ;; esac
    _rl_key="${_rl_line%%=*}"; _rl_val="${_rl_line#*=}"
    [[ "$_rl_key" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] || continue
    _rl_val="${_rl_val%$'\r'}"; _rl_val="${_rl_val#\"}"; _rl_val="${_rl_val%\"}"; _rl_val="${_rl_val#\'}"; _rl_val="${_rl_val%\'}"
    [ "$_rl_key" = EASYORDERS_DASHBOARD_TOKEN ] && _rl_val="${_rl_val#Bearer }"
    export "$_rl_key=$_rl_val"
  done < "$_rl_env"
fi
unset _rl_env _rl_line _rl_key _rl_val
