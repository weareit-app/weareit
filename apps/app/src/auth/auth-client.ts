import { oauthProviderClient } from "@better-auth/oauth-provider/client";
import { createAuthClient } from "better-auth/react";
import { emailOTPClient } from "better-auth/client/plugins";
import { appEnv } from "../env";

const baseUrl = appEnv.apiUrl.replace(/\/rpc\/?$/, "");

// `oauthProviderClient` adds the page's query to every sign-in request on any
// page (@better-auth/oauth-provider 1.7.8 dist/client.mjs, checked
// 2026-12-11). Only It's sign-in page carries an app's authorization request,
// so this runs it there alone.
function onSignInPageOnly(plugin: ReturnType<typeof oauthProviderClient>) {
  for (const fetchPlugin of plugin.fetchPlugins) {
    const hooks = fetchPlugin.hooks;
    const onRequest = hooks.onRequest.bind(hooks);
    hooks.onRequest = (context) =>
      typeof window !== "undefined" && window.location.pathname === "/sign-in"
        ? onRequest(context)
        : Promise.resolve();
  }
  return plugin;
}

export const authClient = createAuthClient({
  // biome-ignore lint/style/useNamingConvention: better-auth names this option.
  baseURL: baseUrl,
  basePath: "/auth",
  // On the sign-in page an app sends people to, `oauthProviderClient` adds the
  // page's signed authorization request to the sign-in, so the server sends the
  // browser back to that app once the code is accepted.
  plugins: [emailOTPClient(), onSignInPageOnly(oauthProviderClient())],
  fetchOptions: { credentials: "include" },
});

// Web sends the session cookie itself; only native reads it (auth-client.native.ts).
export function getSessionCookie(): Promise<string | null> {
  return Promise.resolve(null);
}
