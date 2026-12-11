import { oauthProviderClient } from "@better-auth/oauth-provider/client";
import { createAuthClient } from "better-auth/react";
import { emailOTPClient } from "better-auth/client/plugins";
import { appEnv } from "../env";

const baseUrl = appEnv.apiUrl.replace(/\/rpc\/?$/, "");

export const authClient = createAuthClient({
  // biome-ignore lint/style/useNamingConvention: better-auth names this option.
  baseURL: baseUrl,
  basePath: "/auth",
  // On the sign-in page an app sends people to, `oauthProviderClient` adds the
  // page's signed authorization request to the sign-in, so the server sends the
  // browser back to that app once the code is accepted.
  plugins: [emailOTPClient(), oauthProviderClient()],
  fetchOptions: { credentials: "include" },
});

// Web sends the session cookie itself; only native reads it (auth-client.native.ts).
export function getSessionCookie(): Promise<string | null> {
  return Promise.resolve(null);
}
