# Tasks

## 1. Build

- [x] 1.1 `EXPO_PUBLIC_SITE` switches Expo Router's routes folder to `apps/app/landing/` and turns off `/_sitemap`

- [x] 1.2 Home with the living mark, the title, and the email signup (`EXPO_PUBLIC_SIGNUP_URL`)

- [x] 1.5 Signup Worker (`apps/signup-worker`) that adds the address to a Resend segment, with a hidden-field bot trap

- [x] 1.6 Double opt-in: signed confirmation links, the `/confirm` page, and "Check your email"

- [x] 1.7 Review fixes: shared signup schemas and error codes (`@it/api-contract/signup`), Zod at the Worker's boundary, the link token after `#`, `robots.txt`, a 44-point theme switch, stories, and component tests

- [x] 1.3 About page with draft copy, and the landing not-found page

- [x] 1.4 `noindex, nofollow` on every full-app build

## 2. Before going live

- [x] 2.1 Founder rewrites and approves the About copy, including the paragraph about themself

- [ ] 2.2 Verify weareit.app in Resend, set up and deploy the signup Worker (`apps/signup-worker/README.md`), put its URL in the Render site's `EXPO_PUBLIC_SIGNUP_URL`, and check one real signup and confirmation lands in the Resend segment

- [ ] 2.3 Render static site for `weareit.app`: build `pnpm --filter @it/app build:landing`, publish `apps/app/dist`, set `EXPO_PUBLIC_SITE=landing`; check `/about` loads and an unknown address answers with the not-found page and a 404, and add a rewrite or 404 setting if not

- [ ] 2.4 Mention the Resend list on the privacy page when that page ships

## 3. At launch

- [ ] 3.1 Remove the full app's `noindex`, point `weareit.app` at the full build, and retire `apps/app/landing/`
