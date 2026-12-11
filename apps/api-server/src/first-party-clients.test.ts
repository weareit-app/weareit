import { memoryAdapter } from "better-auth/adapters/memory";
import { afterAll, describe, expect, it } from "vitest";
import { proveHowDesktopClientId } from "@it/api-contract/first-party-apps";
import type { ItDatabase } from "@it/database/database";
import {
  createTestDatabase,
  testDatabaseUrl,
} from "@it/database/test-database";
import type { Log } from "@it/log/log";
import { createAuth, postgresAuthDatabase } from "./auth";

// It's own OAuth clients are written when the auth context starts: on a fresh
// database, and again on every start. If one can't be written, the context
// fails, and the API server stops rather than run without it.

const env = {
  auth: {
    baseUrl: "http://localhost:3001",
    secret: "test-secret-that-is-at-least-32-characters",
  },
  smtp: null,
  webOrigins: ["http://localhost:8082"],
  isProduction: false,
  publicAppUrl: "http://localhost:8082",
};

function captureLog(events: string[]): Log {
  const write = (event: string) => {
    events.push(event);
  };
  return { debug: write, info: write, warn: write, error: write };
}

describe("It's first-party OAuth clients", () => {
  it("stops the auth context when a client can't be written", async () => {
    const events: string[] = [];
    // No `oauthClient` table, so every read and write of a client fails.
    const auth = createAuth(
      memoryAdapter({ user: [], session: [], account: [], verification: [] }),
      captureLog(events),
      env,
    );
    await expect(auth.$context).rejects.toThrow();
    expect(events).toContain("first_party_client_not_saved");
  });

  const connectionString = testDatabaseUrl();
  describe.skipIf(!connectionString)("on Postgres", () => {
    let db: ItDatabase | undefined;

    afterAll(async () => {
      await db?.destroy();
    });

    it("writes the desktop app's client on a fresh database, once", async () => {
      const created = await createTestDatabase(
        connectionString!,
        "it_test_first_party_clients",
      );
      db = created.db;
      const { error } = await created.migrator.migrateToLatest();
      expect(error).toBeUndefined();

      for (let start = 0; start < 2; start++) {
        const auth = createAuth(postgresAuthDatabase(db), captureLog([]), env);
        await auth.$context;
      }

      const rows = await db
        .selectFrom("oauthClient")
        .selectAll()
        .where("clientId", "=", proveHowDesktopClientId)
        .execute();
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({
        redirectUris: ["http://127.0.0.1/callback"],
        grantTypes: ["authorization_code", "refresh_token"],
        skipConsent: true,
        // biome-ignore lint/style/useNamingConvention: the plugin's `oauthClient` field name.
        requirePKCE: true,
      });

      // And Better Auth reads it back: an authorization request reaches the
      // sign-in page instead of failing as an unknown client.
      const auth = createAuth(postgresAuthDatabase(db), captureLog([]), env);
      const url = new URL("http://localhost:3001/auth/oauth2/authorize");
      // biome-ignore-start lint/style/useNamingConvention: OAuth parameter names.
      for (const [key, value] of Object.entries({
        response_type: "code",
        client_id: proveHowDesktopClientId,
        redirect_uri: "http://127.0.0.1:53682/callback",
        scope: "openid",
        state: "state",
        code_challenge: "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
        code_challenge_method: "S256",
      }))
        url.searchParams.set(key, value);
      // biome-ignore-end lint/style/useNamingConvention: OAuth parameter names.
      const response = await auth.handler(
        new Request(url, { headers: { accept: "text/html" } }),
      );
      expect(response.status).toBe(302);
      expect(new URL(response.headers.get("location") ?? "").pathname).toBe(
        "/sign-in",
      );
    });
  });
});
