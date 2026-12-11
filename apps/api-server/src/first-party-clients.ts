import type { BetterAuthPlugin } from "better-auth";
import {
  firstPartyApps,
  oauthGrantTypes,
  oauthScopes,
  proveHowDesktopClientId,
} from "@it/api-contract/first-party-apps";
import type { Log } from "@it/log/log";

// The OAuth clients It trusts as its own (`firstPartyApps` in
// @it/api-contract). They are config, not data people create: nobody can
// register or edit a client over HTTP (`clientPrivileges` in auth.ts), and the
// API server writes these rows at startup, so a fresh database has them as
// soon as the server runs.

// Rows of the plugin's `oauthClient` model, by its field names
// (@better-auth/oauth-provider 1.7.8, `schema.oauthClient`).
const firstPartyClientRows = [
  {
    clientId: proveHowDesktopClientId,
    name: firstPartyApps[proveHowDesktopClientId].name,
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
    grantTypes: [...oauthGrantTypes],
    responseTypes: ["code"],
    scopes: [...oauthScopes],
    // First party: no consent screen. The sign-in page says what Prove.how
    // will see instead (apps/app/app/sign-in.tsx).
    skipConsent: true,
    disabled: false,
  },
];

// Writes the rows when the auth context starts. A row that can't be written
// stops the server (server.ts awaits the context before listening), since an
// app can't sign anyone in without it; a row another server instance wrote
// first counts as written.
export function firstPartyClients(log: Log) {
  return {
    id: "it-first-party-clients",
    async init(ctx) {
      for (const client of firstPartyClientRows) {
        const where = [{ field: "clientId", value: client.clientId }];
        const now = new Date();
        try {
          const existing = await ctx.adapter.findOne({
            model: "oauthClient",
            where,
          });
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
          const written = await ctx.adapter
            .findOne({ model: "oauthClient", where })
            .catch(() => null);
          if (written) continue;
          log.error("first_party_client_not_saved", {
            clientId: client.clientId,
            cause: error,
          });
          throw error;
        }
      }
    },
  } satisfies BetterAuthPlugin;
}
