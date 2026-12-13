# SquadSwipe

Static gaming buddy finder demo. Profiles, matches and chat replies are simulated. Changes stay in browser storage. Use sample data only. Publish the main branch root through GitHub Pages.

Repository name — squadswipe

## Cloudflare beta

Use this branch with Cloudflare Pages Git integration. Build with npm run build and publish dist. The repository root contains the static demo. The build produces the authenticated app, with a Pages Function at /api. Keep server credentials out of Git.

For a new Supabase project, apply supabase/setup.sql in SQL Editor. The single shared snapshot is for a small playtest only. Row-level security is enabled with no direct access for browser clients. Only the server can access the snapshot. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in Cloudflare. Store SUPABASE_SECRET_KEY as an encrypted Pages secret. Use a dedicated project. Set the Supabase Auth site URL to the HTTPS deployment and configure email delivery before inviting outside testers. Email confirmation may require finishing the profile after login. Sessions expire with the access token. Realtime updates use polling every eight seconds in visible tabs.

Run node engine-build.js after editing src/core.js. Run npm test for mocked integration checks. Verify live registration, email confirmation and two-account chat before sharing. Storage is capped at 1.8 MB for this prototype. Migrate to per-user records and individual message rows before expanding access. Reports require manual review. Do not use for sensitive data.
Live beta https://squadswipe.pages.dev/ uses unverified email signup and has no email recovery. Configure custom SMTP and a reset flow before enabling email verification for public accounts.
