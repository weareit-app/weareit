# Tasks

## 1. Build

- [x] 1.1 `EXPO_PUBLIC_SITE` switches Expo Router's routes folder to `apps/app/landing/` and turns off `/_sitemap`

- [x] 1.2 Home with the living mark, the title, and the email signup (`EXPO_PUBLIC_SIGNUP_URL`)

- [x] 1.5 Signup Worker (`apps/signup-worker`) that adds the address to a Resend segment, with a hidden-field bot trap

- [x] 1.6 Double opt-in: signed confirmation links, the `/confirm` page, and "Check your email"

- [x] 1.7 Review fixes: shared signup schemas and error codes (`@it/api-contract/signup`), Zod at the Worker's boundary, the link token after `#`, `robots.txt`, a 44-point theme switch, stories, and component tests

- [x] 1.8 Second review fixes: Resend calls behind one client in the Worker, the signup actions passed to the landing components as props (so stories don't read the environment), one live region per form with focus moved to results, per-page titles and `noindex` at export, and the oRPC exception recorded

- [x] 1.9 Third review fixes: the email provider behind a provider-neutral `EmailList`, Workers Logs without invocation logs, the corner first in keyboard order, Sign up never disabled, no double send on Enter, and tests for focus and the export step

- [x] 1.3 About page with draft copy, and the landing not-found page

- [x] 1.4 `noindex, nofollow` on every full-app build

## 2. Before going live

- [x] 2.1 Founder rewrites and approves the About copy, including the paragraph about themself

- [ ] 2.2 Verify weareit.app in Resend, set up and deploy the signup Worker (`apps/signup-worker/README.md`), put its URL in the Render site's `EXPO_PUBLIC_SIGNUP_URL`, and check one real signup and confirmation lands in the Resend segment

- [ ] 2.3 Render static site for `weareit.app`: build `pnpm --filter @it/app build:landing`, publish `apps/app/dist`, set `EXPO_PUBLIC_SITE=landing`, `EXPO_PUBLIC_SIGNUP_URL=https://signup.weareit.app/`, and `EXPO_PUBLIC_API_URL` (the landing site never calls the API, but every build checks the variable is a URL); check `/about` loads and an unknown address answers with the not-found page and a 404, and add a rewrite or 404 setting if not

- [ ] 2.4 Mention the Resend list on the privacy page when that page ships, including that Resend keeps "email and log data" for 30 days on the Free, Pro, and Scale plans, in the United States, and has "no API endpoint to delete an individual email" (resend.com/security and resend.com/security/gdpr, checked 2026-11-29), so each confirmation email, address and link included, stays there 30 days whether or not anyone confirms; and that Cloudflare keeps the Worker's failure lines, which hold no address, for 3 days (developers.cloudflare.com/workers/observability/logs/workers-logs, checked 2026-11-29)

## 3. At launch

- [ ] 3.1 Remove the full app's `noindex`, point `weareit.app` at the full build, and retire `apps/app/landing/`
