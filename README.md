# HR Nepal ? Phase 1

The supplied workspace was empty. Styling is provisional: no Stitch/Figma files or original logo were available. No operational data is fabricated.

## Local setup
Run `npm ci`, copy `.env.example` to `.env.local`, and set the Supabase project URL and publishable key. Run `npm run dev` and open http://localhost:3000. Without environment values, /dashboard is an explicitly labeled, public setup preview containing no organization data.

## Supabase setup
Apply `supabase/migrations/0001_foundation.sql` using the SQL editor or Supabase CLI. Enable email confirmation, configure password policy and authentication rate limits, and set Site URL to your application origin. Allow `/auth/callback` as a redirect URL. Enable Google in Auth Providers; create a Google OAuth web client and register the Supabase callback URL shown in the provider settings. Keep client secrets in Supabase, never in frontend environment variables.

Bootstrap an organization, active membership, and administrator user_roles assignment using trusted SQL after verifying the user's auth.users ID. New signups receive no organization or role. Administrators can manage memberships through the database permission policies; an invitation acceptance workflow and administration UI remain to be implemented. Store only hashes of invitation tokens. No storage buckets are provisioned because document workflows are outside Phase 1.

## Checks
`npm run typecheck`, `npm run lint`, `npm test`, `npm run build`. Unit tests cover membership admission and credential validation. Live OAuth, email delivery, tenant isolation integration tests and session expiration require a configured Supabase project. Do not treat unit tests as verification of those flows.

## Structure
Routes: src/app; auth and dashboard UI: src/components; clients: src/lib/supabase; authorization: src/services; validation: src/validation; SQL: supabase/migrations; tests: tests; assets: public/assets.

## Known gaps before production
Original design assets and logo, live Supabase verification, database integration tests, responsive browser inspection, invitation acceptance and approval UI, trusted provisioning tooling, robust server enforced remember-me lifetime, comprehensive auth audit ingestion (failed logins and provider events), and recovery session enforcement remain. The remember-me preference is recorded in an HTTP-only session marker; Supabase token persistence follows its cookie policy. Phase 2 must wait for these Phase 1 gaps to be resolved.


## Authentication account setup update
Apply both migrations in order. `0002_account_setup.sql` adds server-managed profile approval, secure signup profile creation, status checks, and initial administrator provisioning. In the trusted Supabase SQL editor run `select public.provision_initial_admin('VERIFIED_AUTH_USER_UUID'::uuid, 'Your organization');` with the real verified user ID. This function is revoked from public API roles and refuses repeat bootstrap. To approve later users, an authorized administrator must create their pending membership and call `approve_member(organization_id,user_id)`; assign appropriate roles separately. Public registration never creates an organization membership.

Routes: /login, /register, /forgot-password, /reset-password, /verify-email, /pending-approval, /unauthorized, /dashboard. Configure Supabase redirect allowlist for http://localhost:3001/auth/callback and http://localhost:3001/auth/callback?next=/reset-password (and equivalent production URLs). Set the site URL to the application origin. Enable Google using the Supabase callback URL in Google Cloud Console. OAuth is not operational until credentials and redirects are configured and tested.

Duplicate registration uses a neutral verification response to avoid account enumeration. Provisional terms must receive operator/legal review before launch. Remember-me currently records preference but does not independently enforce Supabase session duration; configure the provider session policy before production. Responsive CSS is present; browser verification at all requested widths is still required.
