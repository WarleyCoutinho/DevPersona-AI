#!/usr/bin/env bash
# Sobe o roteador (se ainda não estiver no ar) e abre o Claude Code passando por ele.
# Uso: claude-resilient.sh [argumentos do claude]
# Variáveis: CLAUDE_BIN (padrão: claude), ADAPTICODE_RUNTIME_CONFIG, ANTHROPIC_AUTH_TOKEN.
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CFG="${ADAPTICODE_RUNTIME_CONFIG:-$DIR/config.json}"
HOST="127.0.0.1"

if [ ! -f "$CFG" ]; then
  echo "Falta $CFG. Copie config.example.json para config.json e ajuste." >&2
  exit 1
fi

PORT="$(node -e "const c=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'));console.log(c.listen?.port??8090)" "$CFG")"
is_up() { curl -fsS "http://$HOST:$PORT/__status" >/dev/null 2>&1; }

if ! is_up; then
  nohup node "$DIR/router.mjs" >>"$DIR/router.log" 2>&1 &
  for _ in $(seq 1 30); do is_up && break; sleep 0.2; done
  is_up || { echo "O roteador não subiu. Veja $DIR/router.log" >&2; exit 1; }
fi

# Estado da tarefa fica no projeto (o .adapticode é compartilhado entre projetos).
if [ -d ".adapticode" ] && [ ! -f ".adapticode-local/handoff.md" ]; then
  mkdir -p .adapticode-local
  cp .adapticode/runtime/handoff.template.md .adapticode-local/handoff.md
  if GIT_DIR_PATH="$(git rev-parse --git-dir 2>/dev/null)"; then
    mkdir -p "$GIT_DIR_PATH/info"
    grep -qxF ".adapticode-local" "$GIT_DIR_PATH/info/exclude" 2>/dev/null || echo ".adapticode-local" >>"$GIT_DIR_PATH/info/exclude"
  fi
fi

export ANTHROPIC_BASE_URL="http://$HOST:$PORT"
export ANTHROPIC_AUTH_TOKEN="${ANTHROPIC_AUTH_TOKEN:-local}"
exec "${CLAUDE_BIN:-claude}" "$@"
