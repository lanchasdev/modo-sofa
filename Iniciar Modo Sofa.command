#!/bin/zsh
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  source "$HOME/.nvm/nvm.sh"
fi
export PORT=${PORT:-3230}
url="http://localhost:$PORT"
if ! curl -fsS "$url/games.json" >/dev/null 2>&1; then
  [[ -d node_modules/ws ]] || npm ci
  (sleep 1; open "$url") &
  exec node server.cjs
fi
open "$url"
