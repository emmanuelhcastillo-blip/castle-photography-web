#!/usr/bin/env bash
set -euo pipefail
awk '/MemAvailable/ {printf "Available RAM: %.2f GiB\n",$2/1048576; if($2<1048576) exit 1}' /proc/meminfo
available=$(df -Pk . | awk 'NR==2 {print $4}')
(( available >= 2097152 )) || { echo 'Less than 2 GiB free; defer heavy tasks'; exit 1; }
df -h .
# Report only counts, not process command lines or credentials.
printf 'Browser processes: '; pgrep -c -f 'chrome|chromium|firefox|webkit' || true
printf 'Load: '; cat /proc/loadavg
