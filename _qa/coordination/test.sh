#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
git init --bare -q "$tmp/remote.git"
python3 _qa/coordination/tasks.py claim B01 --agent codex --remote "$tmp/remote.git"
if python3 _qa/coordination/tasks.py claim B01 --agent claude --remote "$tmp/remote.git"; then exit 1; fi
if python3 _qa/coordination/tasks.py release B01 --agent claude --remote "$tmp/remote.git"; then exit 1; fi
python3 _qa/coordination/tasks.py release B01 --agent codex --remote "$tmp/remote.git"
python3 _qa/coordination/tasks.py claim B01 --agent claude --remote "$tmp/remote.git"
python3 _qa/coordination/tasks.py release B01 --agent claude --remote "$tmp/remote.git"
echo 'Claim collision, ownership and release tests passed'
