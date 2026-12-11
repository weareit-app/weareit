import {
  createHash,
  createPublicKey,
  randomBytes,
  verify,
  type webcrypto,
} from "node:crypto";
import { memoryAdapter } from "better-auth/adapters/memory";
import { beforeEach, describe, expect, it } from "vitest";
import type { Log } from "@it/log/log";
import { createAuth } from "./auth";
import {
  oauthScopes,
  proveHowDesktopClientId,
} from "@it/api-contract/first-party-apps";

// The OpenID Connect provider as Prove.how's desktop app uses it: a browser
// sign-in with the email code, then the token and userinfo endpoints. Better
// Auth runs on its memory adapter, so this checks It's auth configuration,
// not SQL (the tables are migration 009 in @it/database).

// biome-ignore-start lint/style/useNamingConvention: OAuth parameters and OpenID Connect claims keep their protocol names.
const apiOrigin = "http://localhost:3001";
const appOrigin = "http://localhost:8082";
const issuer = `${apiOrigin}/auth`;
const email = "person@example.com";
// The app sends this name when an email code creates an account
// (apps/app/src/auth/placeholder-account-name.ts).
const placeholderName = "It explorer";

interface LogLine {
  event: string;
  fields: Record<string, unknown>;
}

function captureLog(lines: LogLine[]): Log {
  const write = (event: string, fields: Record<string, unknown> = {}) => {
    lines.push({ event, fields });
  };
  return { debug: write, info: write, warn: write, error: write };
}

function base64Url(bytes: Buffer) {
  return bytes.toString("base64url");
}

function pkce() {
  const verifier = base64Url(randomBytes(32));
  const challenge = base64Url(createHash("sha256").update(verifier).digest());
  return { verifier, challenge };
}

function decodeJwt(token: string) {
  const [header, payload, signature] = token.split(".");
  if (!(header && payload && signature)) throw new Error("Not a JWT");
  return {
    header: JSON.parse(Buffer.from(header, "base64url").toString()) as {
      alg: string;
      kid: string;
    },
    payload: JSON.parse(Buffer.from(payload, "base64url").toString()) as Record<
      string,
      unknown
    >,
    signedPart: `${header}.${payload}`,
    signature: Buffer.from(signature, "base64url"),
  };
}

let logLines: LogLine[];
let auth: ReturnType<typeof createAuth>;
// Each test signs in from its own address, so the auth rate limit, which
// counts per address, doesn't carry from one test to the next.
let clientAddress: string;
let testCount = 0;

beforeEach(() => {
  testCount += 1;
  clientAddress = `192.0.2.${testCount}`;
  logLines = [];
  auth = createAuth(
    memoryAdapter({
      user: [],
      session: [],
      account: [],
      verification: [],
      jwks: [],
      oauthClient: [],
      oauthResource: [],
      oauthClientResource: [],
      oauthRefreshToken: [],
      oauthAccessToken: [],
      oauthConsent: [],
      oauthClientAssertion: [],
    }),
    captureLog(logLines),
    {
      auth: {
        baseUrl: apiOrigin,
        secret: "test-secret-that-is-at-least-32-characters",
      },
      smtp: null,
      webOrigins: [appOrigin],
      isProduction: false,
      publicAppUrl: appOrigin,
    },
  );
});

function call(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("x-forwarded-for", clientAddress);
  return auth.handler(
    new Request(new URL(path, apiOrigin), { ...init, headers }),
  );
}

// What a browser sends when it opens the authorization URL in a tab.
function navigate(url: string, cookie?: string) {
  return auth.handler(
    new Request(url, {
      headers: {
        accept: "text/html",
        ...(cookie ? { cookie } : {}),
      },
    }),
  );
}

function authorizeUrl(params: Record<string, string>) {
  const url = new URL(`${issuer}/oauth2/authorize`);
  for (const [key, value] of Object.entries(params))
    url.searchParams.set(key, value);
  return url.toString();
}

function proveHowRequest(redirectUri: string, challenge: string) {
  return {
    response_type: "code",
    client_id: proveHowDesktopClientId,
    redirect_uri: redirectUri,
    scope: oauthScopes.join(" "),
    state: "state-from-the-app",
    nonce: "nonce-from-the-app",
    code_challenge: challenge,
    code_challenge_method: "S256",
  };
}

// The sign-in page's two requests, as the web app's auth client makes them:
// it asks for a code, then signs in with it, passing the signed authorization
// request from the page's URL as `oauth_query`.
async function signInWithEmailCode(signInPageUrl: string) {
  const oauthQuery = new URL(signInPageUrl).search.slice(1);
  const sent = await call("/auth/email-otp/send-verification-otp", {
    method: "POST",
    headers: { "content-type": "application/json", origin: appOrigin },
    body: JSON.stringify({
      email,
      type: "sign-in",
      ...(oauthQuery ? { oauth_query: oauthQuery } : {}),
    }),
  });
  expect(sent.status).toBe(200);
  const otp = logLines.find((line) => line.event === "development_sign_in_code")
    ?.fields.otp;
  expect(otp).toMatch(/^\d{8}$/);

  const response = await call("/auth/sign-in/email-otp", {
    method: "POST",
    headers: { "content-type": "application/json", origin: appOrigin },
    body: JSON.stringify({
      email,
      otp,
      name: placeholderName,
      ...(oauthQuery ? { oauth_query: oauthQuery } : {}),
    }),
  });
  expect(response.status).toBe(200);
  const cookie = response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  return { body: (await response.json()) as Record<string, unknown>, cookie };
}

async function exchange(body: Record<string, string>) {
  const response = await call("/auth/oauth2/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body).toString(),
  });
  return {
    status: response.status,
    body: (await response.json()) as Record<string, unknown>,
  };
}

describe("It as an OpenID Connect provider", () => {
  it("serves discovery at the issuer", async () => {
    const response = await call("/auth/.well-known/openid-configuration");
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      issuer,
      authorization_endpoint: `${issuer}/oauth2/authorize`,
      token_endpoint: `${issuer}/oauth2/token`,
      userinfo_endpoint: `${issuer}/oauth2/userinfo`,
      jwks_uri: `${issuer}/jwks`,
      revocation_endpoint: `${issuer}/oauth2/revoke`,
      scopes_supported: [...oauthScopes],
      code_challenge_methods_supported: ["S256"],
      grant_types_supported: ["authorization_code", "refresh_token"],
      id_token_signing_alg_values_supported: ["RS256"],
      claims_supported: ["sub", "name", "email", "email_verified"],
    });
  });

  it("signs a new person in through the browser and issues tokens to the desktop app", async () => {
    const { verifier, challenge } = pkce();
    // Any free loopback port: the client is registered without one.
    const redirectUri = "http://127.0.0.1:53682/callback";

    const authorize = await navigate(
      authorizeUrl(proveHowRequest(redirectUri, challenge)),
    );
    expect(authorize.status).toBe(302);
    const signInPage = new URL(authorize.headers.get("location") ?? "");
    expect(`${signInPage.origin}${signInPage.pathname}`).toBe(
      `${appOrigin}/sign-in`,
    );
    expect(signInPage.searchParams.get("client_id")).toBe(
      proveHowDesktopClientId,
    );
    expect(signInPage.searchParams.get("sig")).toBeTruthy();

    // No consent screen: signing in goes straight back to the app.
    const signIn = await signInWithEmailCode(signInPage.toString());
    expect(signIn.body.redirect).toBe(true);
    const callback = new URL(String(signIn.body.url));
    expect(`${callback.origin}${callback.pathname}`).toBe(
      "http://127.0.0.1:53682/callback",
    );
    expect(callback.searchParams.get("state")).toBe("state-from-the-app");
    expect(callback.searchParams.get("iss")).toBe(issuer);
    const code = callback.searchParams.get("code");
    expect(code).toBeTruthy();

    const tokens = await exchange({
      grant_type: "authorization_code",
      client_id: proveHowDesktopClientId,
      code: code ?? "",
      redirect_uri: redirectUri,
      code_verifier: verifier,
    });
    expect(tokens.status).toBe(200);
    expect(tokens.body).toMatchObject({
      token_type: "Bearer",
      scope: oauthScopes.join(" "),
    });
    expect(tokens.body.access_token).toEqual(expect.any(String));
    expect(tokens.body.refresh_token).toEqual(expect.any(String));

    // The ID token is signed with a key from the JWKS and names the person.
    const idToken = decodeJwt(String(tokens.body.id_token));
    const jwks = (await (await call("/auth/jwks")).json()) as {
      keys: (webcrypto.JsonWebKey & { kid: string })[];
    };
    const key = jwks.keys.find((jwk) => jwk.kid === idToken.header.kid);
    expect(idToken.header.alg).toBe("RS256");
    expect(key).toBeDefined();
    expect(
      verify(
        "RSA-SHA256",
        Buffer.from(idToken.signedPart),
        createPublicKey({ key: key as webcrypto.JsonWebKey, format: "jwk" }),
        idToken.signature,
      ),
    ).toBe(true);
    const sub = idToken.payload.sub;
    expect(sub).toEqual(expect.any(String));
    expect(idToken.payload).toMatchObject({
      iss: issuer,
      aud: proveHowDesktopClientId,
      nonce: "nonce-from-the-app",
      name: placeholderName,
      email,
      email_verified: true,
    });

    const userInfo = await call("/auth/oauth2/userinfo", {
      headers: { authorization: `Bearer ${String(tokens.body.access_token)}` },
    });
    expect(userInfo.status).toBe(200);
    // Exactly the claims It shares: not the plugin's split `given_name` and
    // `family_name`, nor `picture`.
    expect(await userInfo.json()).toEqual({
      sub,
      name: placeholderName,
      email,
      email_verified: true,
    });

    const refreshed = await exchange({
      grant_type: "refresh_token",
      client_id: proveHowDesktopClientId,
      refresh_token: String(tokens.body.refresh_token),
    });
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.access_token).toEqual(expect.any(String));
    expect(refreshed.body.access_token).not.toBe(tokens.body.access_token);
    expect(refreshed.body.refresh_token).not.toBe(tokens.body.refresh_token);

    // A refresh token that has been swapped for a new one no longer works.
    const reused = await exchange({
      grant_type: "refresh_token",
      client_id: proveHowDesktopClientId,
      refresh_token: String(tokens.body.refresh_token),
    });
    expect(reused.status).toBe(400);
    expect(reused.body.error).toBe("invalid_grant");
    expect(reused.body.access_token).toBeUndefined();

    // Someone already signed in to It goes straight back to the app.
    const again = pkce();
    const signedIn = await navigate(
      authorizeUrl(
        proveHowRequest("http://127.0.0.1:61000/callback", again.challenge),
      ),
      signIn.cookie,
    );
    expect(signedIn.status).toBe(302);
    const secondCallback = new URL(signedIn.headers.get("location") ?? "");
    expect(`${secondCallback.origin}${secondCallback.pathname}`).toBe(
      "http://127.0.0.1:61000/callback",
    );
    expect(secondCallback.searchParams.get("code")).toBeTruthy();
    expect(secondCallback.searchParams.get("state")).toBe("state-from-the-app");
    expect(secondCallback.searchParams.get("iss")).toBe(issuer);

    // The sign-in code never reaches anything but the development log line.
    expect(JSON.stringify(signIn.body)).not.toContain(email);
  });

  it("refuses a redirect URI that isn't registered, without redirecting there", async () => {
    const { challenge } = pkce();
    const response = await navigate(
      authorizeUrl(
        proveHowRequest("https://attacker.example/callback", challenge),
      ),
    );
    expect(response.status).toBe(302);
    const location = new URL(response.headers.get("location") ?? "");
    expect(location.origin).toBe(apiOrigin);
    expect(location.searchParams.get("error")).toBe("invalid_redirect");
  });

  it("refuses another loopback path", async () => {
    const { challenge } = pkce();
    const response = await navigate(
      authorizeUrl(proveHowRequest("http://127.0.0.1:53682/other", challenge)),
    );
    const location = new URL(response.headers.get("location") ?? "");
    expect(location.origin).toBe(apiOrigin);
    expect(location.searchParams.get("error")).toBe("invalid_redirect");
  });

  it("refuses a request without PKCE", async () => {
    const {
      code_challenge: _,
      code_challenge_method: __,
      ...request
    } = proveHowRequest("http://127.0.0.1:53682/callback", "unused");
    const response = await navigate(authorizeUrl(request));
    expect(response.status).toBe(302);
    const location = new URL(response.headers.get("location") ?? "");
    expect(`${location.origin}${location.pathname}`).toBe(
      "http://127.0.0.1:53682/callback",
    );
    expect(location.searchParams.get("error")).toBe("invalid_request");
    expect(location.searchParams.get("state")).toBe("state-from-the-app");
    // RFC 9207 section 2: error responses name the issuer too.
    expect(location.searchParams.get("iss")).toBe(issuer);
    expect(location.searchParams.get("code")).toBeNull();
  });

  it("refuses a token request with the wrong code verifier", async () => {
    const { challenge } = pkce();
    const redirectUri = "http://127.0.0.1:53682/callback";
    const authorize = await navigate(
      authorizeUrl(proveHowRequest(redirectUri, challenge)),
    );
    const signIn = await signInWithEmailCode(
      authorize.headers.get("location") ?? "",
    );
    const code = new URL(String(signIn.body.url)).searchParams.get("code");
    const tokens = await exchange({
      grant_type: "authorization_code",
      client_id: proveHowDesktopClientId,
      code: code ?? "",
      redirect_uri: redirectUri,
      code_verifier: pkce().verifier,
    });
    // RFC 6749 section 5.2 names this `invalid_grant`; the plugin answers
    // 401 `invalid_request`. Either way no tokens are issued.
    expect(tokens.status).toBe(401);
    expect(tokens.body.error).toBe("invalid_request");
    expect(tokens.body.access_token).toBeUndefined();
  });

  it("stops a refresh token working once the app revokes it", async () => {
    const { verifier, challenge } = pkce();
    const redirectUri = "http://127.0.0.1:53682/callback";
    const authorize = await navigate(
      authorizeUrl(proveHowRequest(redirectUri, challenge)),
    );
    const signIn = await signInWithEmailCode(
      authorize.headers.get("location") ?? "",
    );
    const code = new URL(String(signIn.body.url)).searchParams.get("code");
    const tokens = await exchange({
      grant_type: "authorization_code",
      client_id: proveHowDesktopClientId,
      code: code ?? "",
      redirect_uri: redirectUri,
      code_verifier: verifier,
    });
    const refreshToken = String(tokens.body.refresh_token);

    // What Prove.how sends when someone signs out.
    const revoked = await call("/auth/oauth2/revoke", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: proveHowDesktopClientId,
        token: refreshToken,
        token_type_hint: "refresh_token",
      }).toString(),
    });
    expect(revoked.status).toBe(200);

    const refreshed = await exchange({
      grant_type: "refresh_token",
      client_id: proveHowDesktopClientId,
      refresh_token: refreshToken,
    });
    expect(refreshed.status).toBe(400);
    expect(refreshed.body.error).toBe("invalid_grant");
    expect(refreshed.body.access_token).toBeUndefined();
  });

  it("lets nobody register, edit, or delete clients over HTTP", async () => {
    const { cookie } = await signInWithEmailCode(`${appOrigin}/sign-in`);
    const headers = {
      "content-type": "application/json",
      origin: appOrigin,
      cookie,
    };
    const newClient = {
      redirect_uris: ["http://127.0.0.1/callback"],
      token_endpoint_auth_method: "none",
    };
    const attempts: [string, unknown][] = [
      ["/auth/oauth2/create-client", newClient],
      // Dynamic client registration (RFC 7591), signed in or not.
      ["/auth/oauth2/register", newClient],
      [
        "/auth/oauth2/update-client",
        {
          client_id: proveHowDesktopClientId,
          update: { redirect_uris: ["https://attacker.example/callback"] },
        },
      ],
      ["/auth/oauth2/delete-client", { client_id: proveHowDesktopClientId }],
      [
        "/auth/oauth2/client/rotate-secret",
        { client_id: proveHowDesktopClientId },
      ],
    ];
    for (const [path, body] of attempts) {
      const response = await call(path, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });
      expect(response.status, path).toBeGreaterThanOrEqual(400);
      expect(response.status, path).toBeLessThan(500);
    }
    const anonymous = await call("/auth/oauth2/register", {
      method: "POST",
      headers: { "content-type": "application/json", origin: appOrigin },
      body: JSON.stringify(newClient),
    });
    expect(anonymous.status).toBeGreaterThanOrEqual(400);
    expect(anonymous.status).toBeLessThan(500);

    // The desktop app's client is still there, unchanged.
    const { challenge } = pkce();
    const authorize = await navigate(
      authorizeUrl(
        proveHowRequest("http://127.0.0.1:53682/callback", challenge),
      ),
    );
    const signInPage = new URL(authorize.headers.get("location") ?? "");
    expect(`${signInPage.origin}${signInPage.pathname}`).toBe(
      `${appOrigin}/sign-in`,
    );
  });
});
// biome-ignore-end lint/style/useNamingConvention: OAuth parameters and OpenID Connect claims keep their protocol names.
