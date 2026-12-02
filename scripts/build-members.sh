#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm --prefix factory ci --no-audit --no-fund
npm --prefix factory run build
mkdir -p members-dist/{factory/dist,fonts,img,css,js}
cp factory/{index.html,privacy.html,factory.css,castle-gate.webp} members-dist/factory/
cp factory/dist/factory.js members-dist/factory/dist/
cp fonts/*.woff2 members-dist/fonts/
cp img/logo-mark-small.webp members-dist/img/
cp favicon.png members-dist/
cp css/factory-entry.css members-dist/css/
cp js/members-copy.js members-dist/js/
# Point return navigation to public portfolio. Do not publish source, schemas or docs.
python3 - <<'PY'
from pathlib import Path
p=Path('members-dist/factory/index.html')
s=p.read_text().replace('href="../"','href="https://castlecreative.pro/"')
p.write_text(s)
p=Path('members-dist/factory/dist/factory.js')
s=p.read_text().replace('"../?lang="','"https://castlecreative.pro/?lang="').replace("'../?lang='","'https://castlecreative.pro/?lang='")
p.write_text(s)
PY
printf '/ /factory/ 302\n' > members-dist/_redirects
cat > members-dist/_headers <<'EOF'
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Robots-Tag: noindex
/factory/*
  Cache-Control: no-store
EOF
