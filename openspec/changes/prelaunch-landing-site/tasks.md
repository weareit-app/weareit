# Tasks

## 1. Build

- [x] 1.1 `EXPO_PUBLIC_SITE` switches Expo Router's routes folder to `apps/app/landing/` and turns off `/_sitemap`

- [x] 1.2 Home with the living mark, the title, and the Buttondown signup form (`EXPO_PUBLIC_SIGNUP_FORM_URL`)

- [x] 1.3 About page with draft copy, and the landing not-found page

- [x] 1.4 `noindex, nofollow` on every full-app build

## 2. Before going live

- [x] 2.1 Founder rewrites and approves the About copy, including the paragraph about themself

- [ ] 2.2 Create the Buttondown list; copy the embed-subscribe form URL from its embedding settings into the Render site's `EXPO_PUBLIC_SIGNUP_FORM_URL`; confirm the email field name is `email` with one real signup

- [ ] 2.3 Render static site for `weareit.app`: build `pnpm --filter @it/app build:landing`, publish `apps/app/dist`, set `EXPO_PUBLIC_SITE=landing`

- [ ] 2.4 Mention the Buttondown list on the privacy page when that page ships

## 3. At launch

- [ ] 3.1 Remove the full app's `noindex`, point `weareit.app` at the full build, and retire `apps/app/landing/`
