# Design

## Context

See proposal.md. Accounts are Better Auth 1.7.8 on the API server (`basePath` `/auth`), with the email-code plugin; the web app signs in with Better Auth's client against the API origin with cookies.

## Goals / Non-Goals

**Goals:** a standard OpenID Connect provider that a native app can use with PKCE and a loopback redirect; one sign-in that also creates the account; nothing new for people to approve beyond one plain line.

**Non-Goals:** dynamic client registration, consent screens, a goals or tasks API, account linking with other providers.

## Decisions

1. **Better Auth's own provider.** `@better-auth/oauth-provider` 1.7.8 with Better Auth's `jwt` plugin for ID tokens and the JWKS, so sessions, accounts, and sign-in methods stay in one place. ID tokens use RS256, the algorithm OpenID Connect Discovery requires providers to offer.
2. **Issuer** is the auth base URL, `<BETTER_AUTH_URL>/auth`; the plugin serves discovery at `<issuer>/.well-known/openid-configuration` through the existing `/auth/*` route.
3. **Clients are config.** The API server writes its first-party clients at startup (`apps/api-server/src/first-party-clients.ts`), so a fresh database has them once the server runs and the definition has one owner. Client and resource management over HTTP is refused for everyone.
4. **Prove.how's client**: `prove-how-desktop`, public (`none`), native, PKCE S256, redirect `http://127.0.0.1/callback` with any port, grants `authorization_code` and `refresh_token`, scopes `openid profile email offline_access goals tasks`, consent skipped. `goals` and `tasks` are registered and granted but read by nothing yet.
5. **Login page.** The plugin sends people to `<PUBLIC_APP_URL>/sign-in` with the authorization request signed in the query. On web, the auth client's provider plugin sends that query with the sign-in, and the server answers with the app's redirect, which the client follows.
6. **Claims.** `sub` (the account ID), `name`, `email`, and `email_verified` in both the ID token and userinfo, and nothing else about the person. The plugin's userinfo also returns `given_name`, `family_name`, and `picture` with the `profile` scope, and its options can't remove them, so a small plugin (`apps/api-server/src/shared-claims-only.ts`) keeps only the shared claims, and discovery's `claims_supported` lists only those.
7. **Tables** by a Kysely migration matching what Better Auth's generator produces (jsonb arrays, timestamptz); tokens and consents go with the account when it is deleted.

## Risks / Trade-offs

- [The login page lives on another origin than the API] → Both are on one site (`localhost` locally, `weareit.app` in production), so the session cookie is sent; `PUBLIC_APP_URL` must point at the web app.
- [Placeholder names reach Prove.how] → Open question in proposal.md.
- [The plugin's discovery omits `none` from `token_endpoint_auth_methods_supported`] → It lists `none` only when unauthenticated client registration is on or a client discovery is configured (`publicClientSupported` in @better-auth/oauth-provider 1.7.8's dist, `authorize-*.mjs`, checked 2026-12-11); the token endpoint still accepts the public client. Prove.how should not rely on that list.
