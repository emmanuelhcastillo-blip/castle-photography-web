#!/usr/bin/env bash
set -euo pipefail
root=$(git rev-parse --show-toplevel)
cd "$root"
[[ $(git remote get-url origin) == *emmanuelhcastillo-blip/castle-photography-web* ]] || { echo 'Wrong repository'; exit 1; }
for cmd in python3 node npm git gh blender ffmpeg gitleaks; do command -v "$cmd" >/dev/null; done
awk '/MemAvailable/ {printf "Available RAM: %.2f GiB\n",$2/1048576; if($2<1048576) exit 1}' /proc/meminfo
df -h .
git status --short
git log -1 --oneline
report=$(mktemp); trap 'rm -f "$report"' EXIT
gitleaks detect --source . --no-git --redact --report-path "$report" >/dev/null 2>&1
printf 'Working tree secret scan passed\n'
