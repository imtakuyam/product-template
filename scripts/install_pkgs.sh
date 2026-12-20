#!/bin/bash
# クラウドのセッションでだけ依存を入れる。PC では開発者が自分で入れるので何もしない
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "$CLAUDE_PROJECT_DIR"

# クラウドの Setup script は Node だけ入れる。pnpm の版は packageManager に揃える
if ! command -v pnpm >/dev/null; then
  npm install -g "$(node -p "require('./package.json').packageManager")"
fi

pnpm install --frozen-lockfile
