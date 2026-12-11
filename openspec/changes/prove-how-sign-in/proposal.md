# Proposal

## Why

The founder decided on 2026-12-11 that people sign in to the Prove.how desktop app with their It account. Prove.how opens It in the system browser, so whatever sign-in It offers (today an email code; later passkeys and "Sign in with GitHub") works there with no extra work in Prove.how. This makes It an OpenID Connect provider. It is not one of the features in `docs/spec/features.md`; it supports them by letting one It account reach a second app.

## What Changes

What people see:

- **In Prove.how**: they choose to sign in, and their browser opens It's sign-in page.
- **It's sign-in page** (`/sign-in`, web): the same email-code sign-in as the save screen. Above the email field, one line says what Prove.how will see: "Signing in lets Prove.how see your name, email address, goals, and tasks." They enter their email, then the eight-digit code; "Use a different email" takes them back to the email field. If they have no It account yet, this creates one, so there is no separate sign-up.
- **After the code**: the page says it is taking them back to Prove.how, and the browser returns to the app, which is now signed in. There is no "allow access" screen; Prove.how is It's own app.
- **Already signed in to It in that browser**: the browser goes straight back to Prove.how.

Out of scope: passkeys and "Sign in with GitHub" (coming; this change must leave room for them, which the browser flow does), a name step for new accounts, any goals or tasks in It, a page for people to see or remove the apps they have let in, other apps registering themselves.

## Capabilities

### New Capabilities
- `sign-in-with-it`: apps It trusts sign people in with their It account through It's sign-in page.

## Impact

- API server: Better Auth's OAuth provider and JWT plugins; Prove.how's client written at startup.
- Database: migration 009 adds the provider's tables.
- App: the `/sign-in` page on web.
- Docs: `docs/architecture/decisions.md` (Identity and privacy), `docs/architecture/dependency-policy.md` (Auth).
- Production: `PUBLIC_APP_URL` must be the web app's origin on the API server, since the sign-in page is found there.

## Open questions

- Final wording of the Prove.how line and the sign-in page, including "Use a different email" (founder writes or approves all copy). It has no goals or tasks yet, so the line names data It does not hold.
- New accounts are named "It explorer" until a name step exists, so Prove.how sees that name. Should Prove.how treat it as no name, or should a name step come first?
- The privacy page (`full-privacy-page`) should say that apps you sign in to with It see your name and email address.
