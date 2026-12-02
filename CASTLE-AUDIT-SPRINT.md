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

## Cycle 3 — photography service localization
Implemented static ES/EN photography landing pages, reciprocal language links and canonical metadata, localized WhatsApp and legal links, sitemap entries and home navigation routing. Preserved original pricing and imagery. Local Playwright smoke checks: 9/9 passed (Chromium, Firefox, WebKit × PT/ES/EN, 390×844, HTTP 200, language, four alternate links, price, no horizontal overflow). Remaining: legacy query routing, other three service translations, wider browser/accessibility coverage before main promotion. No DNS, payment or authentication changes.

I03 promotion: integrated photography locale candidate 235a45e onto current main; added fixed route locale, legacy query redirect, preserved explicit language selector, cache version 2 and reproducible photo-locales.cjs. Nine browser/locale cases passed including redirect, price, viewport and home language. Hosted verification pending. B01: hosted /AGENTS.md returned HTTP 404; other exclusions still to verify.

## Home locale release candidate (I01, I14–I17)
Baseline: main 2417b44. Released photography service routes in ES/EN return HTTP 200. Nine known internal and historical paths return 404 on the custom domain (B01 evidence only).
The homepage now generates static ES and EN copies from the existing template and translations. Locale HTML, self-referencing canonical, reciprocal alternates, social metadata, and sitemap agree. Legacy homepage query links preserve unrelated parameters and anchors. Translated 30 descriptive image alternatives in each locale. CSS, originals, prices and the reservation form were not changed.
Checks: regression reproduced on baseline; candidate passes three locales with JavaScript disabled and legacy navigation/lightbox with JavaScript enabled in Chromium, Firefox and WebKit. Six same-locale Chromium viewport screenshots at 390 and 1440 px (dark and reduced motion) match byte-for-byte. Generation checksum/rebuild and public exclusion check pass. See docs/VISUAL-ENGINEERING-PLAYBOOK.md for separate creative research.
Release: review via draft PR; production publishes separately. Simple, premium, other service languages and booking reconciliation are not covered by this patch. Keep current production signup, payments and DNS unaffected.
