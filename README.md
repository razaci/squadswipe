[![SquadSwipe — Find your next teammate. Play the beta](squad-banner.png)](https://squadswipe.pages.dev/)

<div align="center">

## [🎮 Open SquadSwipe — Play online](https://squadswipe.pages.dev/)

Free public beta · 18+ · Works in your browser

</div>

## Everyone’s offline. You’ve got two hours. Who’s in?

Maybe you need a third for ranked, a co-op partner who won’t skip the cutscenes, or someone who’ll laugh when the extraction goes sideways. **SquadSwipe** helps you find people who play your games, keep your hours, and share your idea of a good time.

- **Find your kind of player.** Filter by game, platform, region, skill, and mic preference. See when people usually play before you swipe.
- **Swipe right to team up.** When you both say yes, chat opens. Say hi, swap Discord invites, and pick a game.
- **Get a lobby going.** Open Play Now to fill an empty slot tonight, or schedule the next session and add it to your calendar.

**[Jump into SquadSwipe →](https://squadswipe.pages.dev/)**

---

The [live beta](https://squadswipe.pages.dev/) runs on Cloudflare Pages and Supabase. Email addresses are unverified and password resets are unavailable during the beta.

## Cloudflare beta

Use this branch with Cloudflare Pages Git integration. Build with npm run build and publish dist. The repository root contains the static demo. The build produces the authenticated app, with a Pages Function at /api. Keep server credentials out of Git.

For a new Supabase project, apply supabase/setup.sql in SQL Editor. The single shared snapshot is for a small playtest only. Row-level security is enabled with no direct access for browser clients. Only the server can access the snapshot. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in Cloudflare. Store SUPABASE_SECRET_KEY as an encrypted Pages secret. Use a dedicated project. Set the Supabase Auth site URL to the HTTPS deployment and configure email delivery before inviting outside testers. Email confirmation may require finishing the profile after login. Sessions expire with the access token. Realtime updates use polling every eight seconds in visible tabs.

Run node engine-build.js after editing src/core.js. Run npm test for mocked integration checks. Verify live registration, email confirmation and two-account chat before sharing. Storage is capped at 1.8 MB for this prototype. Migrate to per-user records and individual message rows before expanding access. Reports require manual review. Do not use for sensitive data.
Live beta https://squadswipe.pages.dev/ uses unverified email signup and has no email recovery. Configure custom SMTP and a reset flow before enabling email verification for public accounts.
