# Tasks

## 1. Server

- [x] 1.1 Add `@better-auth/oauth-provider` 1.7.8 and the `jwt` plugin to the auth boundary; RS256, issuer `<BETTER_AUTH_URL>/auth`

- [x] 1.2 Write `prove-how-desktop` at startup; refuse client and resource management over HTTP

- [x] 1.3 Put `name`, `email`, and `email_verified` in the ID token

- [x] 1.4 Migration 009 for the provider's tables; regenerate table types

## 2. App

- [x] 2.1 `/sign-in` on web: email code, the Prove.how line, back to the app after the code

- [x] 2.2 Add the provider's client plugin to the web auth client, active on the sign-in page only

## 3. Tests

- [x] 3.1 API: discovery, loopback on any port with PKCE, email code, code exchange, refresh, userinfo with exactly the shared claims, ID token signature, refused redirect, missing PKCE (with `state` and `iss`), wrong verifier, a reused or revoked refresh token refused, no client registration, editing, or deletion over HTTP

- [x] 3.4 API: the startup write of `prove-how-desktop` on a fresh Postgres database, and the server stopping when it can't be written

- [x] 3.2 Database: tokens and consents go with the account

- [x] 3.3 App: the line shows only for a signed Prove.how request; sign-in, wrong code, and using a different email

## 4. Before production

- [ ] 4.1 Founder approves the sign-in page copy and the Prove.how line

- [ ] 4.2 Set `PUBLIC_APP_URL` to the web app's origin on the API server

- [ ] 4.3 Say on the privacy page what apps signed in with It see
