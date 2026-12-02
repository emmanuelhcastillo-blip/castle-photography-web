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
