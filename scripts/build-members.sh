#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm --prefix factory ci --no-audit --no-fund
npm --prefix factory run build
# Build a fresh allowlisted release in a temporary directory, then replace output.
out=$(mktemp -d "$PWD/.members-dist.XXXXXX")
trap 'rm -rf "$out"' EXIT
mkdir -p "$out"/{factory/dist,fonts,img,css,js}
cp factory/{index.html,privacy.html,factory.css,castle-gate.webp} "$out/factory/"
cp factory/dist/factory.js "$out/factory/dist/"
cp fonts/*.woff2 "$out/fonts/"
cp img/logo-mark-small.webp "$out/img/"
cp favicon.png "$out/"
cp css/factory-entry.css "$out/css/"
cp js/members-copy.js "$out/js/"
printf '/ /factory/ 302\n' > "$out/_redirects"
cat > "$out/_headers" <<'EOF'
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  X-Robots-Tag: noindex
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://mbikhficiiqczdhobdme.supabase.co wss://mbikhficiiqczdhobdme.supabase.co; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests
/factory/*
  Cache-Control: no-store
EOF
# Reject source files, configuration, dotfiles and unexpected assets.
python3 - "$out" <<'PY'
from pathlib import Path
import sys
root=Path(sys.argv[1])
allowed={'_headers','_redirects','favicon.png','factory/index.html','factory/privacy.html','factory/factory.css','factory/castle-gate.webp','factory/dist/factory.js','img/logo-mark-small.webp','css/factory-entry.css','js/members-copy.js'}
actual={str(p.relative_to(root)) for p in root.rglob('*') if p.is_file()}
fonts={str(p.relative_to(root)) for p in root.glob('fonts/*.woff2')}
assert actual==allowed|fonts, f'Unexpected or missing files: {actual^(allowed|fonts)}'
assert fonts, 'No local fonts'
print('Release allowlist OK:',len(actual),'files')
PY
rm -rf -- members-dist
mv -- "$out" members-dist
trap - EXIT
