import { expo } from "@better-auth/expo";
import { oauthProvider } from "@better-auth/oauth-provider";
import { type DBAdapterInstance, betterAuth } from "better-auth";
import { emailOTP, jwt } from "better-auth/plugins";
import nodemailer from "nodemailer";
import type { ItDatabase } from "@it/database/database";
import type { Log } from "@it/log/log";
import type { ServerEnv } from "./env";
import {
  oauthGrantTypes,
  oauthScopes,
  sharedClaims,
} from "@it/api-contract/first-party-apps";
import { firstPartyClients } from "./first-party-clients";
import { sharedClaimsOnly } from "./shared-claims-only";

// Where Better Auth keeps its tables: It's Postgres database in the server,
// Better Auth's memory adapter in tests.
export function postgresAuthDatabase(db: ItDatabase) {
  return {
    db,
    type: "postgres" as const,
    schemaName: "public",
    transaction: true,
  };
}

type AuthDatabase = ReturnType<typeof postgresAuthDatabase> | DBAdapterInstance;

export function createAuth(
  database: AuthDatabase,
  log: Log,
  env: Pick<
    ServerEnv,
    "auth" | "smtp" | "webOrigins" | "isProduction" | "publicAppUrl"
  >,
) {
  const { smtp } = env;
  const mailer = smtp
    ? nodemailer.createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.isSecure,
        auth: { user: smtp.user, pass: smtp.password },
      })
    : null;

  const trustedOrigins = [
    ...env.webOrigins,
    "weareit://",
    ...(env.isProduction ? [] : ["exp://**"]),
  ];

  // It as an OpenID Connect provider (docs/architecture/decisions.md, "It as
  // an OpenID Connect provider"). The issuer is the auth base URL, which is
  // where the plugin serves discovery:
  // `<issuer>/.well-known/openid-configuration`. Appended rather than resolved
  // with `new URL`, which would drop a path in the base URL.
  const issuer = `${env.auth.baseUrl.replace(/\/+$/, "")}/auth`;
  // People sign in on the web app's sign-in page, which hands the signed
  // authorization request back to the server with the sign-in.
  const signInPage = new URL("/sign-in", env.publicAppUrl).toString();

  return betterAuth({
    appName: "It",
    // biome-ignore lint/style/useNamingConvention: better-auth names this option.
    baseURL: env.auth.baseUrl,
    basePath: "/auth",
    secret: env.auth.secret,
    database,
    trustedOrigins,
    plugins: [
      expo(),
      jwt({
        // Every OpenID Connect provider must offer RS256 for ID tokens
        // (OpenID Connect Discovery 1.0, section 3,
        // `id_token_signing_alg_values_supported`, checked 2026-12-11); the
        // jwt plugin's default is EdDSA.
        jwks: { keyPairConfig: { alg: "RS256" } },
        jwt: { issuer },
        // Sessions stay cookies; nothing here needs a session JWT header.
        disableSettingJwtHeader: true,
      }),
      oauthProvider({
        scopes: [...oauthScopes],
        loginPage: signInPage,
        // Every client It has skips consent (first-party-clients.ts), so
        // nothing reaches a consent page; the option is required.
        consentPage: signInPage,
        grantTypes: [...oauthGrantTypes],
        // Discovery lists only the claims It shares (shared-claims-only.ts),
        // and the plugin lets a client ask for nothing outside this list
        // (`getSupportedClaims` in @better-auth/oauth-provider 1.7.8's dist,
        // checked 2026-12-11).
        advertisedMetadata: {
          // biome-ignore lint/style/useNamingConvention: an OpenID Connect discovery field.
          claims_supported: ["sub", ...Object.keys(sharedClaims)],
        },
        // The plugin puts these claims only in userinfo, as OpenID Connect
        // Core 1.0 section 5.4 describes when an access token is issued
        // (`createIdToken` in @better-auth/oauth-provider 1.7.8's dist, and
        // the spec, checked 2026-12-11). The ID token carries them as well, so
        // an app knows who signed in without a second request.
        customIdTokenClaims: ({ user, scopes }) => ({
          ...(scopes.includes("profile") ? { name: user.name } : {}),
          ...(scopes.includes("email")
            ? {
                email: user.email,
                // biome-ignore lint/style/useNamingConvention: an OpenID Connect claim name.
                email_verified: user.emailVerified,
              }
            : {}),
        }),
        // Clients are config, written at startup: nobody manages them or
        // protected resources over HTTP.
        clientPrivileges: () => false,
        resourcePrivileges: () => false,
      }),
      firstPartyClients(log),
      sharedClaimsOnly(),
      emailOTP({
        otpLength: 8,
        expiresIn: 10 * 60,
        allowedAttempts: 5,
        // biome-ignore lint/style/useNamingConvention: better-auth names this option.
        storeOTP: "hashed",
        // biome-ignore lint/style/useNamingConvention: better-auth names this option.
        async sendVerificationOTP({ email, otp, type }) {
          // The env schema requires SMTP in production, so this is only
          // ever local development or tests.
          if (!(mailer && smtp)) {
            // Local development only, with no email server: the one place a
            // log may hold a sign-in code (CODING_STANDARDS.md, "Logging").
            log.info("development_sign_in_code", { type, otp });
            return;
          }
          await mailer.sendMail({
            from: smtp.from,
            to: email,
            subject: "Your It sign-in code",
            text: `Your It sign-in code is ${otp}. It expires in 10 minutes.`,
          });
        },
      }),
    ],
    // Better Auth's own messages go through the server log. Its logger is
    // also passed extra arguments of any type (`...args: any[]` in
    // @better-auth/core 1.7.8 dist/env/logger.d.mts, checked 2026-10-22),
    // which this can't review for personal data, so only the message is kept.
    logger: {
      log: (level, message) => log[level]("better_auth", { message }),
    },
    emailAndPassword: { enabled: false },
    rateLimit: { enabled: true },
  });
}
