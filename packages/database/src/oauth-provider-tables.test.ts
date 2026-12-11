import { sql } from "kysely";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Migrator } from "kysely";
import type { ItDatabase } from "./database";
import {
  createTestDatabase,
  testDatabaseUrl,
} from "./test-database.test-support";

// Migration 009: the OpenID Connect provider's tables. Deleting an account
// must take every app's access to it along, and the token columns must hold
// the JSON arrays Better Auth writes.
const connectionString = testDatabaseUrl();

describe.skipIf(!connectionString)("OpenID Connect provider tables", () => {
  let db: ItDatabase;

  beforeAll(async () => {
    let migrator: Migrator;
    ({ db, migrator } = await createTestDatabase(
      connectionString!,
      "it_test_oauth_provider_tables",
    ));
    const { error } = await migrator.migrateToLatest();
    expect(error).toBeUndefined();
  });

  afterAll(async () => {
    await db?.destroy();
  });

  it("removes an account's tokens and consents with the account", async () => {
    const now = new Date();
    await db
      .insertInto("user")
      .values({
        id: "user_1",
        name: "It explorer",
        email: "person@example.com",
      })
      .execute();
    await db
      .insertInto("session")
      .values({
        id: "session_1",
        token: "session-token",
        expiresAt: now,
        userId: "user_1",
      })
      .execute();
    await db
      .insertInto("oauthClient")
      .values({
        id: "client_row",
        clientId: "app-client",
        redirectUris: JSON.stringify(["http://127.0.0.1/callback"]),
        scopes: JSON.stringify(["openid", "goals"]),
      })
      .execute();
    await db
      .insertInto("oauthRefreshToken")
      .values({
        id: "refresh_1",
        token: "hashed-refresh",
        clientId: "app-client",
        sessionId: "session_1",
        userId: "user_1",
        expiresAt: now,
        createdAt: now,
        scopes: JSON.stringify(["openid", "offline_access"]),
      })
      .execute();
    await db
      .insertInto("oauthAccessToken")
      .values({
        id: "access_1",
        token: "hashed-access",
        clientId: "app-client",
        userId: "user_1",
        refreshId: "refresh_1",
        expiresAt: now,
        createdAt: now,
        scopes: JSON.stringify(["openid"]),
      })
      .execute();
    await db
      .insertInto("oauthConsent")
      .values({
        id: "consent_1",
        clientId: "app-client",
        userId: "user_1",
        scopes: JSON.stringify(["openid"]),
        createdAt: now,
        updatedAt: now,
      })
      .execute();

    const client = await db
      .selectFrom("oauthClient")
      .select(["redirectUris", "scopes"])
      .executeTakeFirstOrThrow();
    expect(client).toEqual({
      redirectUris: ["http://127.0.0.1/callback"],
      scopes: ["openid", "goals"],
    });

    await db.deleteFrom("user").where("id", "=", "user_1").execute();

    const remaining = await sql<{ count: string }>`
      select (select count(*) from "oauthRefreshToken")
        + (select count(*) from "oauthAccessToken")
        + (select count(*) from "oauthConsent") as count
    `.execute(db);
    expect(remaining.rows[0]?.count).toBe("0");
    // The client is config, not the person's: it stays.
    expect(
      await db.selectFrom("oauthClient").select("clientId").execute(),
    ).toEqual([{ clientId: "app-client" }]);
  });
});
