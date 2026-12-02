# Castle Creative — audit sprint 2026-12-02
Source audit: main 1f96796, member preview cc19b2e. Public site: 34 imgs (32 lazy), 1.83 MB sum src; 21,520px mobile height; 4 axe contrast findings across two configurations; language links/legal untranslated; static GitHub Pages security headers missing; preview CSP active. No production subscriptions or payments.
## Execution order
1. Critical public fixes: typography-led premium invitation and FAQ (no castle image, no cards); hide test portal link until auth verified; contact via localized WhatsApp; validate booking; focus handling and contrast; test 3 languages and sizes.
2. Full i18n including legal docs/local services and SEO metadata, canonical/hreflang; no language fallback leaks. Preserve legacy URLs and gallery 17 frames.
3. Mobile performance, Lighthouse lab tests, contrast and keyboard audit, Firefox/WebKit if installed, defer heavy effects, optimize responsive image assets; compare with baseline.
4. Prepare secure Cloudflare staging of public site and rollback procedure, do not touch apex/DNS without verified migration and authorization.
5. Resend verified domain; safely configure SMTP and exact auth redirects, actual email test to own mailbox. No secrets in logs/code. Avoid changes to other apps in shared project.
6. LGPD and terms drafts for legal review, explicit image publication consent, retention/deletion, no false compliance claims.
7. Admin, quotes, private deliveries, sandbox Mercado Pago with verified signed webhook, entitlements, refunds; no real charge or subscription until tested.
8. ATLAS integration, privacy-conscious lead tracking, conversion measurement. No unsolicited mass messaging.
## Design contract
Minimal editorial functional; original typography/palette; no literal castles, fantasy, generated concept images, repetitive cards, ornamental icons or forced symmetry. Real tested browser layouts. Preserve portfolio, prices, bookings, routes, public contacts. Commit each change and log checks, blockers, next work. 
## First cycle
Code staged in release/audit-sprint-20261202. Verify before main promotion. Remaining actions are not complete.

## Cycle 2 — localization release candidate
Public critical fixes are in main 89d1a94. New locale-links module preserves explicit language on internal navigation, translates service-link labels, and routes legal links to static ES/EN versions with reciprocal hreflang and localized metadata. Legal translations preserve existing terms verbatim in substance; independent LGPD/consumer-law review and policy revision remain open. Service landing pages themselves remain PT pending full translations. Validate candidate with actual browser before main promotion. Next: localize four service pages and premium control labels, consolidate shared locale resolver, performance baseline, creative benchmark before visual redesign.

Verification: Chromium mobile localhost isolated worktree, 15/15 checks passed (home/simple/premium + privacy/terms × PT/ES/EN); all 17 frames retained, expected legal routes, reciprocal 4 hreflang links, legacy query redirect, no page errors on main/simple/premium. First run hit occupied port; retried on dedicated port 18793. No production SMTP/payment/DNS changes. Production deployment verification remains a follow-up after promotion.

## Infrastructure A06/A08-A12 — 2026-12-02
Gitleaks working-tree scan zero findings; not a full history audit. Cloudflare OAuth Pages write verified and existing castle-members-preview listed, no deploy. Supabase connector internal error and MCP HTTP 502, no shared database changes. Recovery tooling lockfile, preflight and browser smoke test added under _qa/infra. Chromium/Firefox/WebKit and Sharp/Axe imports verified. Available RAM 2.43 GiB, disk 31 GB; sequential browser runs, no unrelated process termination. Automation manager previously returned 404; no schedule change. npm audit returned nonzero; review before declaring security complete. No production changes.

## A06/A09 follow-up
Removed optional vulnerable Wrangler and glTF Transform dependencies from isolated QA manifest rather than force-downgrading. npm audit 0 findings (previously 7); clean npm ci and all three browser smoke tests, Sharp and Axe passed. External Box copies remain excluded from Castle use pending remediation. Supabase MCP and API endpoints now HTTP 401 unauthenticated as expected; authenticated connector listed active healthy shared project. No database writes. No production deployment.

## A10 recovery rehearsal
2026-12-02: fresh detached worktree from bae5570, npm ci from lockfile, Chromium/Firefox/WebKit launch, Sharp WebP/AVIF and Axe import passed. Preflight secret scan passed, 2.19 GiB available RAM and 30 GiB disk. Removed only disposable rehearsal worktree. Full OS/Box snapshot restoration not attempted because machine is shared. QA npm audit zero findings; optional external tools still outside QA scope.
