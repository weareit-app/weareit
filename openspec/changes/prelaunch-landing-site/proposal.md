# Proposal

## Why

The founder wants something public at `weareit.app` before the app is ready: the living mark, the promise, a way to hear when It opens, and a short About page. Everything else stays out of reach and out of search engines until launch (founder, 2026-11-29). `docs/spec/features.md` has no item for a pre-launch site; the closest are §3's "Opt-in checkbox (unticked by default) for emails from It", which the confirmed signup here serves ahead of accounts, and §9's public pages, which stay cut until launch.

## What Changes

What people see:

- **Home (`/`)**: the living We Are It mark, the title "It can be better.", and an email field: "Sign up for updates about It.". Under it, one short note says we'll only email about It and that people can unsubscribe anytime. Pressing Sign up sends the address without leaving the page, then says "Check your email." The email holds a link to a page with a "Confirm my email" button; only after pressing it is the address on the list (double opt-in).
- **Confirm (`/confirm`)**: where the confirmation email's link opens. It shows "Confirm my email"; pressing it puts the address on the list and says "You're on the list." An expired, cut-off, or altered link says "That link didn't work." with a way back to sign up.
- **About (`/about`)**: what we're building, where things stand, and who's building it, in the founder's words.
- **Corner**: a link between Home and About, and the theme switch. No site menu, footer, or sign-in.
- **Any other address** shows "There's nothing here yet." with a link home. The export includes that page; whether Render answers with it and a 404 status is checked at deploy (task 2.3).

Behind the scenes:

- One build setting, `EXPO_PUBLIC_SITE=landing`, builds the site from `apps/app/landing/` instead of `apps/app/app/`. The export holds only those pages, in its HTML and its JavaScript, so no other page can be opened or crawled.
- Every full-app web export tells search engines not to index it (`noindex, nofollow`, in the page shell `apps/app/app/+html.tsx`) until launch. The landing build's last step (`scripts/finish-landing-export.ts`) gives About its own title and description, puts `noindex` on the confirm and not-found pages, and writes a `robots.txt` that asks search engines to skip `/confirm`.

Out of scope:

- Storing signups in It's own database.
- Measurement of any kind on the landing site.
- Spanish.

Must leave room for:

- Removing the full app's `noindex` at launch, and the landing site's routes folder then.
- Moving signups to an oRPC endpoint on It's API later: the list stays in Resend, the request and error shapes are already in `@it/api-contract/signup`, and the signup URL is one setting.
- §3's opt-in checkbox at signup: people confirmed here are already on the list when accounts arrive.

## Capabilities

### New Capabilities
- `prelaunch-landing-site`: the landing build, its pages, the email signup, and what search engines may index.

## Impact

- App: `apps/app/landing/` routes; landing components in `src/components/landing/` and the signup client in `src/landing/`; two public variables (`EXPO_PUBLIC_SITE`, `EXPO_PUBLIC_SIGNUP_URL`); `noindex` in the full app's page shell; `web:landing` and `build:landing` scripts.
- Contract: `@it/api-contract/signup`, the request schemas and error codes the app and the Worker share.
- Shared UI: the theme switch becomes one 44-point control with a drawn track and thumb, everywhere it appears, the full app and iOS included, not just the landing site.
- Hosting: a Render static site built with `pnpm --filter @it/app build:landing` serves `weareit.app` until launch.
- Services: a Resend contact segment (Resend's free marketing plan holds 1,000 contacts, and the free transactional plan sends 100 emails a day; resend.com/pricing, checked 2026-11-29), and a Cloudflare Worker on the free plan (`apps/signup-worker`), deployed with a pinned `wrangler` through `pnpm dlx`.

## Open questions

- Where the site names Resend as the list's keeper (the signup note doesn't; the privacy page will).
- Resend's docs describe no double opt-in (resend.com/docs contacts and consent pages, checked 2026-11-29), so the Worker does it with signed links and no storage. Someone could still make the Worker send confirmation emails to addresses that aren't theirs, using up the 100 a day Resend's free plan allows. Revisit with Cloudflare's rate limiting binding if that happens; its page doesn't say whether the free plan has it (developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit, checked 2026-11-29).
- Whether the full app's pull-request previews should also sit behind a password, beyond `noindex`.
