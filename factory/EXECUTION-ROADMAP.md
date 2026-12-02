# Castle Creative — execution contract
2026-12-02. This file supersedes conflicting status notes in older release documents. Public main 5b75b23 currently provides the invitation only; separate Cloudflare Pages preview is deployed. No automated payments or subscriptions are live.
## Visual standard
Luxury editorial creative studio, architectural photography and authentic original rendered assets. No cartoon/game styling, forced symmetry, geometric decorative patterns, generic AI iconography, gratuitous cards or badges. Preserve public portfolio identity. Use asymmetrical composition, typography, negative space, tactile materials, motivated light, subtle motion with reduced-motion support. Render actual production assets in Blender; no concept images presented as completed work. Validate real browser layouts and compression before publishing.
## Ordered release gates
1. Integrations: Resend domain verified, DNS and Cloudflare HTTP 200 previously confirmed. SMTP credential creation UI blank; resolve, scope to sending and domain, never expose in logs or repo. Configure exact callback URLs and preserve shared settings. Confirm real account signup/reset/login/logout with delivered emails. No public activation before successful test.
2. Security, performance, accessibility, compatibility: isolated release, CSP, RLS/advisors, dependency audit, test role isolation, stale sessions, private data, abuse/rate limits, WCAG keyboard/contrast/reduced motion, Chromium/WebKit/Firefox, mobile, measure Core Web Vitals, validate translations and routes.
3. Domain: production Pages deployment, add custom domain in Cloudflare before Hostinger CNAME, preserve apex and other DNS; verify HTTPS and stable links, then link main. Keep preview noindex.
4. Admin: secure owner dashboard, scoped server authorization, audit trail, leads, quotes, status, calendar, cancellation and manual reconciliation. Never trust user metadata for roles.
5. Payments: merchant authorization, sandbox checkout, signed verified webhooks, amount/currency/idempotency/retries, refunds, consent/versioned contract and real membership entitlements. No live billing without end-to-end verification.
6. Delivery: private storage, quotas, expiring links, asset review and revisions, client history and deletion/retention.
7. Design production: architectural art direction, Blender original final assets, responsive editorial layout, no decorative AI components, measured rendering and browser QA.
8. SEO/privacy/contracts: public metadata/sitemap/local service pages, legal review (LGPD, cancellation, usage rights, invoice/tax treatment), versioned terms, backups and restore rehearsal, release rollback, documentation.
9. ATLAS integration: opt-in leads and controlled outreach, record opportunities and conversion, no spam; prioritize first paying clients.
## Current cycle
Release hardening: clean allowlisted deployment, CSP restricted to Supabase and self, explicit public portfolio return URL, clear private UI on account change, no secrets in build. Actual test results recorded separately. Production main untouched. Resend verification succeeded; SMTP not configured until valid sending credential obtained. 
