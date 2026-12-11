import { z } from "zod";

// The apps It trusts as its own: they sign people in with their It account
// (docs/architecture/decisions.md, "It as an OpenID Connect provider"). The API
// server registers each as an OAuth client, and It's sign-in page names the
// app and says what it will see. Both read them from here.

// Scopes It can grant. `goals` and `tasks` are for Prove.how. It has no goals
// or tasks of its own yet, so no API reads either scope: granting them gates
// nothing until such an API exists.
export const oauthScopes = [
  "openid",
  "profile",
  "email",
  "offline_access",
  "goals",
  "tasks",
] as const;

// The OAuth grants It allows: a browser sign-in, then refreshes.
export const oauthGrantTypes = ["authorization_code", "refresh_token"] as const;

// The OpenID Connect claims It shares on sign-in, with the scope that grants
// each. Nothing else about a person leaves It this way.
export const sharedClaims = {
  name: "profile",
  email: "email",
  // biome-ignore lint/style/useNamingConvention: an OpenID Connect claim name.
  email_verified: "email",
} as const satisfies Record<string, (typeof oauthScopes)[number]>;

export const firstPartyApps = {
  "prove-how-desktop": {
    name: "Prove.how",
    sharedLine:
      "Signing in lets Prove.how see your name, email address, goals, and tasks.",
  },
} as const;

export type FirstPartyAppId = keyof typeof firstPartyApps;
export type FirstPartyApp = (typeof firstPartyApps)[FirstPartyAppId];

export const proveHowDesktopClientId =
  "prove-how-desktop" satisfies FirstPartyAppId;

export const firstPartyAppIdSchema = z.enum(
  Object.keys(firstPartyApps) as [FirstPartyAppId, ...FirstPartyAppId[]],
);
