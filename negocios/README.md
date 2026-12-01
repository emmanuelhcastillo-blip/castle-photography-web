# Castle Business first usable slice
Separate public-facing commercial inquiry tab, no accounts, database, billing, new pricing or DNS changes. Uses the existing owner portfolio artwork and brand fonts/tokens; independent assets loaded only on the new page; one extra footer link on the candidate homepage. Candidate intentionally noindex pending review.
Run from worktree: python3 -m http.server 8766 --bind 127.0.0.1; then CASTLE_CAPTURE_DIR=/path/to/evidence node _qa/business-smoke.mjs (requires existing locked _qa dependencies + Chrome). Test intercepts WhatsApp; no real messages sent. The form has native contact fallback if JS disabled. Data is shared with WhatsApp when opened, not only on final send.
No automatic membership, customer registration or confirmed booking. Request a recurring proposal via the real existing contact; validate demand first. Do not merge until owner has reviewed the actual local preview; existing security PR #27 remains separate.

## Verified results (2026-12-01)
Chrome on Box: 1440x900, 390x844, 320x740; 5 services, three languages, two themes, no horizontal overflow at tested widths/languages, validation, clipboard, recurring proposal, actual request encoded and intercepted by Playwright, no CSP violations, JS errors or failed requests. No-JS fallback contact verified. Candidate original gallery, booking and footer link verified. Six full-page theme screenshots and results saved to /workspace/castle-inspection/evidence/business-*.png and business-smoke-final.json. No message sent or live checkout performed. Firefox/Safari and external WhatsApp redirect not tested; no performance benchmark or full original homepage visual comparison. Main unchanged. No new render was generated; existing portfolio images and original static grain texture are reused.

## Optical gateway
See [GATEWAY.md](GATEWAY.md) for the two-way connection, tests and remaining limitations.
