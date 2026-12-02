#!/usr/bin/env python3
"""Verify the publication boundary in Git and optionally on Castle's public site."""

import argparse
from pathlib import Path
import re
import subprocess
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, build_opener

ROOT = Path(__file__).resolve().parents[2]
PUBLIC_ORIGIN = 'https://castlecreative.pro'
HISTORICAL_DIRECTORIES = ('antigua', 'studio', 'studio-next', 'studio-v8')
INTERNAL_DOCUMENTS = (
    'AGENTS.md',
    'CASTLE-MASTER-INDEX.md',
    'CASTLE-AUDIT-SPRINT.md',
    'docs/WORK-HANDOFF.md',
)
PUBLIC_ROUTES = (
    '/',
    '/simple.html',
    '/premium/',
    '/fotografo-boa-vista/',
    '/criacao-de-sites-boa-vista/',
    '/edicao-de-video-reels/',
    '/design-publicidade-boa-vista/',
    '/privacidade.html',
    '/termos.html',
    '/es/privacidad/',
    '/es/terminos/',
    '/en/privacy/',
    '/en/terms/',
    '/img/foto-hero.webp',
    '/sitemap.xml',
)


def check_config():
    config = (ROOT / '_config.yml').read_text(encoding='utf-8')
    excluded = set(re.findall(r'^  - ([\w.-]+)$', config, re.M))
    required = {path.split('/')[0] for path in INTERNAL_DOCUMENTS}
    required.update(HISTORICAL_DIRECTORIES, ('_qa',))
    if missing := required - excluded:
        raise SystemExit(f'Missing publication exclusions: {", ".join(sorted(missing))}')

    files = subprocess.check_output(
        ['git', '-C', str(ROOT), 'ls-files', '-z'], text=True
    ).split('\0')
    for path in files:
        if path.endswith('.md') and path.split('/')[0] not in excluded:
            raise SystemExit(f'Unexcluded documentation: {path}')
    print('Public deployment exclusions verified for all tracked Markdown and historical directories')


class NoRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def check_hosted():
    excluded_routes = [f'/{path}' for path in INTERNAL_DOCUMENTS]
    for directory in HISTORICAL_DIRECTORIES:
        excluded_routes.extend((f'/{directory}/', f'/{directory}/index.html'))
    excluded_routes.append('/_qa/package.json')

    opener = build_opener(NoRedirects)
    failures = []
    for expected, routes in ((200, PUBLIC_ROUTES), (404, excluded_routes)):
        for route in routes:
            try:
                with opener.open(PUBLIC_ORIGIN + route, timeout=10) as response:
                    observed = response.status
            except HTTPError as error:
                observed = error.code
                error.close()
            except (URLError, TimeoutError) as error:
                observed = str(error)
            print(f'{observed} {route}', flush=True)
            if observed != expected:
                failures.append(f'{route} expected HTTP {expected}, got {observed}')
    if failures:
        raise SystemExit('\n'.join(failures))
    print(f'Hosted publication verified at {PUBLIC_ORIGIN}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--hosted', action='store_true', help='also check live HTTP routes')
    args = parser.parse_args()
    check_config()
    if args.hosted:
        check_hosted()
