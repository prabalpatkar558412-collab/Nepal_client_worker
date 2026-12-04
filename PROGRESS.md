# Progress

## 2026-12-04 — Day 1 remains blocked

- Confirmed the Supabase origin embedded in production JavaScript matches local configuration; no secret values recorded.
- Confirmed profiles REST returns HTTP 404, PGRST205 (public.profiles absent from schema cache). This alone does not prove the database table is absent.
- Inspected local migrations 0001–0003: foundation tables/RLS, profile creation trigger and approval/bootstrap functions, profile completion RPC.
- Remote schema and migration history are unverified. No SQL was applied and no data was changed.
- Browser host unavailable; Vercel window minimized. No configured Supabase CLI/database connection is available.
- Required next: authorized Supabase SQL/dashboard access; inspect remote migration history and catalogs, reconcile existing objects, apply only pending compatible migrations, then verify RLS/triggers/roles and approval using dedicated test users.
- Email login/signup, Google OAuth, password recovery and approval remain unverified end to end. Dedicated account/inbox access required.
- Phase 2 has not started. Roadmap recorded in PROJECT_PLAN.md.
- Disk checked before writing: approximately 147 GB free. Documentation-only update; no new application test claims.

## 2026-12-04 — Authentication theme consistency

Root causes: approved navy UI changes were uncommitted and absent from the deployed site; global emerald defaults still styled post-login/fallback components outside scoped blue auth layouts. Replaced legacy green tokens/colors with navy defaults, retained approved blue layouts, and standardized logout on /login. Legacy /auth aliases redirect to canonical routes. No Vercel configuration file or local project link exists; hosting settings require external access.

Validation: TypeScript, lint, 11 tests, production build. Local production HTTP checks: login/register/forgot/reset/verify render approved shell; legacy signup redirects to register; signed-out pending/session-expired/unauthorized redirect to login; cancelled OAuth callback redirects to the categorized error page. Authenticated approval/RLS and live provider flows remain unverified without test sessions. Before push, live /login lacked reference-auth markup.

## Login security update — local, not deployment-ready

Login now uses /auth/login POST for native and hydrated submissions. Same-origin checks reject cross-site/missing-Origin requests. Email is trimmed/lowercased. Credential failures are generic. Internal redirects are allowlisted by origin/path rules. Valid existing users redirect from /login to /dashboard. Auth metadata is noindex/nofollow.

Server-side Upstash limiter atomically reserves attempts for hashed IP (30) and email (5) per 15-minute bucket; successful attempts release their reservation. Production requires AUTH_SESSION_SECRET (32+ random bytes), UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN. Missing configuration fails closed with 503. Do not deploy until these secrets are configured and real Redis limits verified. Supabase's own password endpoint/rate-limit policy must also be verified: application limits do not govern direct requests to the public provider endpoint.

Email login creates HTTP-only, production-Secure, SameSite=Lax auth cookies and a signed session deadline (8 hours unchecked; 30 days remembered). Proxy refresh cannot extend this deadline. Existing OAuth/provider sessions keep their provider policy. Approval polling/profile completion and password reset now use authenticated same-origin server endpoints to support HTTP-only cookies.

UI retains the approved blue layout. Login has immediate server-rendered content, one visible h1, exact field validation, focused polite errors, linked remember checkbox, Caps Lock hint, loading/in-flight guard, reduced-motion support and AA small-text colors. Logos use a local 400px WebP (200px intrinsic display) without oversized optimizer requests; portrait is local.

Browser tests blocked: browser access host unavailable and Chrome minimized. Desktop/375px interaction and real success/wrong-password tests require browser access and a dedicated test account. Native POST/CSRF/error fallback HTTP checks were exercised; no credentials appear in redirect query strings. No deployment or live-login success is claimed.
