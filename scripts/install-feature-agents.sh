#!/usr/bin/env bash
# Copies the 15 feature agents into ~/.claude/agents so they work in EVERY repo
# (erydu-api, daybook-web, daybook-admin, daybook-app, daybook-pipeline).
# Run from the erydu-api repo root:  bash scripts/install-feature-agents.sh
set -euo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)/docs/agents/feature-agents"
DEST="$HOME/.claude/agents"
mkdir -p "$DEST"
for f in "$SRC"/f[0-9][0-9]-*.md; do
  cp "$f" "$DEST/"
  echo "installed $(basename "$f")"
done
echo "Done. In Claude Code, say for example:"
echo "  Use the f06-economy-gamification agent to fix issue #123"
