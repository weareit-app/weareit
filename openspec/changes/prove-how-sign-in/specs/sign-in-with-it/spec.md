# Spec Delta

## Purpose

Apps It trusts, starting with the Prove.how desktop app, sign people in with their It account through It's sign-in page in the system browser.

## ADDED Requirements

### Requirement: Standard provider
The API server SHALL be an OpenID Connect provider with discovery at `<issuer>/.well-known/openid-configuration`, where the issuer is `<BETTER_AUTH_URL>/auth`, and SHALL serve authorization, token, userinfo, JWKS, and revocation endpoints. It SHALL support only the authorization code grant with PKCE (S256) and the refresh token grant.

#### Scenario: Discovery
- **WHEN** an app reads the discovery document
- **THEN** it names the issuer and every endpoint above, and the scopes `openid profile email offline_access goals tasks`

### Requirement: Prove.how's client
The `prove-how-desktop` client SHALL exist on every database once the API server has started. It SHALL be public, SHALL require PKCE, SHALL accept `http://127.0.0.1/callback` on any port and no other redirect, and SHALL skip the consent screen. Nobody SHALL be able to register, edit, or delete a client over HTTP.

#### Scenario: Another redirect
- **WHEN** an authorization request names a redirect URI that isn't registered
- **THEN** It shows its error page and never sends the browser to that URI

#### Scenario: No PKCE
- **WHEN** an authorization request has no code challenge
- **THEN** the app gets an `invalid_request` error and no code

### Requirement: One sign-in
When an app sends a person to It, the sign-in page SHALL be It's email-code sign-in, SHALL say in one line what that app will see, and SHALL create the account if the email has none. After a code is sent, the page SHALL let the person go back and use a different email. After the code is accepted, the browser SHALL return to the app's redirect URI with an authorization code. A person already signed in to It in that browser SHALL go straight back.

#### Scenario: New person
- **WHEN** someone with no It account signs in from Prove.how with an emailed code
- **THEN** It creates their account and the browser returns to Prove.how, which can exchange the code for tokens

### Requirement: Claims
The ID token SHALL carry `sub` (the account ID), `name`, `email`, and `email_verified` when the matching scopes are granted; userinfo SHALL carry the standard OpenID profile and email claims.

#### Scenario: Userinfo
- **WHEN** Prove.how calls userinfo with its access token
- **THEN** it gets the same `sub` as in the ID token, with the name and email address

### Requirement: Privacy
Before signup nothing changes: an app's sign-in sends nothing from the device's onboarding draft. On sign-in It SHALL share only the account ID, the standard OpenID profile, and the email address with the app. It SHALL store the app's tokens and grants with the account and delete them when the account is deleted. The sign-in page SHALL say what the app will see before the person enters their email. Nothing about which apps a person uses SHALL be public.

#### Scenario: Account deleted
- **WHEN** an account is deleted
- **THEN** its tokens and grants for every app are deleted with it

### Requirement: Honest status
The sign-in page SHALL name only what the app will see and SHALL not suggest It has goals or tasks of its own before it does; the `goals` and `tasks` scopes SHALL gate nothing until an API reads them.

#### Scenario: Goals scope today
- **WHEN** Prove.how is granted `goals`
- **THEN** no It data is reachable with it, because It holds no goals

### Requirement: Accessibility
The sign-in page SHALL work by keyboard (each field submits with Enter), SHALL label its fields for screen readers, SHALL announce errors as alerts, and SHALL not rely on color or motion to convey meaning.

#### Scenario: Wrong code
- **WHEN** the code is wrong
- **THEN** a screen reader announces "That code didn't work. Check it, or send another code."
