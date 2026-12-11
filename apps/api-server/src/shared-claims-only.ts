import { createAuthMiddleware } from "better-auth/api";
import type { BetterAuthPlugin } from "better-auth";
import { sharedClaims } from "@it/api-contract/first-party-apps";

// Keeps the userinfo response to the claims It shares (`sharedClaims` in
// @it/api-contract) and `sub`. With the `profile` scope the OpenID Connect
// provider plugin also returns `given_name` and `family_name`, split from the
// name, and `picture` (`STANDARD_CLAIMS` in @better-auth/oauth-provider 1.7.8's
// dist, checked 2026-12-11), and its `customUserInfoClaims` option can add or
// replace claims but not remove them (`pickClaims`, same file).
export function sharedClaimsOnly() {
  const kept = new Set(["sub", ...Object.keys(sharedClaims)]);
  return {
    id: "it-shared-claims-only",
    hooks: {
      after: [
        {
          matcher: (context) => context.path === "/oauth2/userinfo",
          // Better Auth's middleware type asks for a promise; nothing here
          // waits.
          handler: createAuthMiddleware((ctx) => {
            const claims: unknown = ctx.context.returned;
            if (
              typeof claims === "object" &&
              claims !== null &&
              !(claims instanceof Error)
            )
              ctx.context.returned = Object.fromEntries(
                Object.entries(claims).filter(([name]) => kept.has(name)),
              );
            return Promise.resolve();
          }),
        },
      ],
    },
  } satisfies BetterAuthPlugin;
}
