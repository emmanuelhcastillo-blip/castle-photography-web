# Internal hardening, 2026-12-01

Scope: current root portfolio, simplified page, privacy, terms and 404. No CSS, images, layout or domain changes.

- CSP via early HTML meta tag, with exact SHA-256 hashes for existing inline scripts, same-origin script sources, no unsafe-inline/unsafe-eval for scripts, and restrictive object/base/frame/worker/form destinations. Inline styles remain allowed because the site's existing CSS and animation code depend on them.
- Translation and book markup now use explicit DOM creation; translated WhatsApp destinations are allowlisted; booking template substitution treats input literally and caps names.
- Cache keys are updated only for changed JavaScript.
- Run `npm --prefix _qa run security:check` and `npm --prefix _qa test` before release; test WhatsApp redirects on mobile and normal/reduced-motion modes. Hashes must be regenerated if inline scripts change.
- GitHub Pages does not provide arbitrary custom response headers. Meta CSP cannot implement frame-ancestors or HSTS; HTTPS and a suitable edge/hosting configuration must be verified separately.
- Archived site versions and their remote lead endpoint are outside this change. Frontend controls are not server authorization. Review backend access policies, abuse controls, secret management, and archive publication separately. Do not publish any private data or credentials to this repository.
