# Proposal

## Why

The founder wants something public at `weareit.app` before the app is ready: the living mark, the promise, a way to hear when It opens, and a short About page. Everything else stays out of reach and out of search engines until launch (founder, 2026-11-29).

## What Changes

What people see:

- **Home (`/`)**: the living We Are It mark, the title "It can be better.", and an email field: "Get an email when It opens". Under it, one plain paragraph says what we'll send, that the address goes to Buttondown and nowhere else, and that every email can be unsubscribed from. Pressing Sign up hands the address to Buttondown's own page, which confirms it.
- **About (`/about`)**: what we're building, where things stand, and a few sentences about the founder, with the contact address. Draft copy; the founder rewrites and approves it.
- **Corner**: a link between Home and About, and the theme switch. No site menu, footer, or sign-in.
- **Any other address** shows "There's nothing here yet." with a link home, and a 404 status.

Behind the scenes:

- One build setting, `EXPO_PUBLIC_SITE=landing`, builds the site from `apps/app/landing/` instead of `apps/app/app/`. The export holds only those pages, in its HTML and its JavaScript, so no other page can be opened or crawled.
- Every full-app build tells search engines not to index it (`noindex, nofollow`) until launch.

Out of scope:

- Storing signups in It's own database, and sending launch email ourselves.
- Measurement of any kind on the landing site.
- Spanish.

Must leave room for:

- Removing the full app's `noindex` at launch, and the landing site's routes folder then.
- Moving the list off Buttondown later (export the list; the form URL is one setting).

## Capabilities

### New Capabilities
- `prelaunch-landing-site`: the landing build, its pages, the email signup, and what search engines may index.

## Impact

- App: `apps/app/landing/` routes; `src/landing/` signup form and corner; two public variables (`EXPO_PUBLIC_SITE`, `EXPO_PUBLIC_SIGNUP_FORM_URL`); `noindex` in the full app's root layout; `web:landing` and `build:landing` scripts.
- Hosting: a Render static site built with `pnpm --filter @it/app build:landing` serves `weareit.app` until launch.
- Services: a Buttondown account on its free plan (first 100 subscribers).

## Open questions

- The About page's paragraph about the founder (founder writes it).
- Whether the full app's pull-request previews should also sit behind a password, beyond `noindex`.
