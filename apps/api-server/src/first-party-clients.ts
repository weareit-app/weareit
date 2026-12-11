import type { BetterAuthPlugin } from "better-auth";
import type { Log } from "@it/log/log";

// The OAuth clients It trusts as its own: apps that sign people in with their
// It account (docs/architecture/decisions.md, "It as an OpenID Connect
// provider"). They are config, not data people create: nobody can register or
// edit a client over HTTP (`clientPrivileges` in auth.ts), and the API server
// writes these rows at startup, so a fresh database has them as soon as the
// server runs.

export const proveHowDesktopClientId = "prove-how-desktop";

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

// Rows of the plugin's `oauthClient` model, by its field names
// (@better-auth/oauth-provider 1.7.8, `schema.oauthClient`).
const firstPartyClients = [
  {
    clientId: proveHowDesktopClientId,
    name: "Prove.how",
    // A public native app (RFC 8252): no secret, so PKCE with S256 is
    // required. The plugin requires PKCE of every client whose
    // token_endpoint_auth_method is `none` and accepts only S256
    // (`isPKCERequired` and `authorizeEndpoint` in @better-auth/oauth-provider
    // 1.7.8's dist, checked 2026-12-11).
    clientSecret: null,
    tokenEndpointAuthMethod: "none",
    applicationType: "native",
    // biome-ignore lint/style/useNamingConvention: the plugin's `oauthClient` field name.
    requirePKCE: true,
    // The plugin accepts any port on a registered http loopback URI, as
    // RFC 8252 section 7.3 asks, with everything else matching exactly
    // (`findRegisteredRedirectUri` in @better-auth/oauth-provider 1.7.8's
    // dist, checked 2026-12-11), so the app may listen on any free port.
    redirectUris: ["http://127.0.0.1/callback"],
    grantTypes: ["authorization_code", "refresh_token"],
    responseTypes: ["code"],
    scopes: [...oauthScopes],
    // First party: no consent screen. The sign-in page says what Prove.how
    // will see instead (apps/app/app/sign-in.tsx).
    skipConsent: true,
    disabled: false,
  },
];

export function firstPartyClientsPlugin(log: Log) {
  return {
    id: "it-first-party-clients",
    async init(ctx) {
      for (const client of firstPartyClients) {
        const where = [{ field: "clientId", value: client.clientId }];
        try {
          const existing = await ctx.adapter.findOne({
            model: "oauthClient",
            where,
          });
          const now = new Date();
          if (existing)
            await ctx.adapter.update({
              model: "oauthClient",
              where,
              update: { ...client, updatedAt: now },
            });
          else
            await ctx.adapter.create({
              model: "oauthClient",
              data: { ...client, createdAt: now, updatedAt: now },
            });
        } catch (error) {
          // Another server instance may have written the row first; anything
          // else shows up as `invalid_client` when the app signs in.
          log.error("first_party_client_not_saved", {
            clientId: client.clientId,
            cause: error,
          });
        }
      }
    },
  } satisfies BetterAuthPlugin;
}
