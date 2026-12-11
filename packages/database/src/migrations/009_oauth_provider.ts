import type { Kysely } from "kysely";

// Tables for It as an OAuth 2.1 / OpenID Connect provider, so apps such as
// Prove.how can sign people in with their It account
// (docs/architecture/decisions.md, "It as an OpenID Connect provider"). The
// columns are the ones Better Auth's `jwt` plugin and `@better-auth/oauth-provider`
// 1.7.8 declare, with the types Better Auth's own migration generator gives
// them on Postgres (`getMigrations` from `better-auth/db/migration`, run on
// 2026-12-11): arrays and objects are jsonb, dates are timestamptz. The
// first-party clients themselves are not rows here: the API server writes them
// at startup from its own config (apps/api-server/src/first-party-clients.ts).
export async function up(db: Kysely<unknown>) {
  // Signing keys for ID tokens. Private keys are encrypted with
  // BETTER_AUTH_SECRET.
  await db.schema
    .createTable("jwks")
    .addColumn("id", "text", (column) => column.primaryKey())
    .addColumn("publicKey", "text", (column) => column.notNull())
    .addColumn("privateKey", "text", (column) => column.notNull())
    .addColumn("createdAt", "timestamptz", (column) => column.notNull())
    .addColumn("expiresAt", "timestamptz")
    .addColumn("alg", "text")
    .addColumn("crv", "text")
    .execute();

  await db.schema
    .createTable("oauthClient")
    .addColumn("id", "text", (column) => column.primaryKey())
    .addColumn("clientId", "text", (column) => column.notNull().unique())
    .addColumn("clientSecret", "text")
    .addColumn("clientDiscoveryId", "text")
    .addColumn("disabled", "boolean")
    .addColumn("skipConsent", "boolean")
    .addColumn("enableEndSession", "boolean")
    .addColumn("subjectType", "text")
    .addColumn("scopes", "jsonb")
    .addColumn("clientCredentialsScopes", "jsonb")
    .addColumn("userId", "text", (column) =>
      column.references("user.id").onDelete("cascade"),
    )
    .addColumn("createdAt", "timestamptz")
    .addColumn("updatedAt", "timestamptz")
    .addColumn("name", "text")
    .addColumn("uri", "text")
    .addColumn("icon", "text")
    .addColumn("contacts", "jsonb")
    .addColumn("tos", "text")
    .addColumn("policy", "text")
    .addColumn("softwareId", "text")
    .addColumn("softwareVersion", "text")
    .addColumn("softwareStatement", "text")
    .addColumn("redirectUris", "jsonb", (column) => column.notNull())
    .addColumn("postLogoutRedirectUris", "jsonb")
    .addColumn("backchannelLogoutUri", "text")
    .addColumn("backchannelLogoutSessionRequired", "boolean")
    .addColumn("tokenEndpointAuthMethod", "text")
    .addColumn("applicationType", "text")
    .addColumn("jwks", "text")
    .addColumn("jwksUri", "text")
    .addColumn("grantTypes", "jsonb")
    .addColumn("responseTypes", "jsonb")
    .addColumn("requirePKCE", "boolean")
    .addColumn("dpopBoundAccessTokens", "boolean")
    .addColumn("referenceId", "text")
    .addColumn("metadata", "jsonb")
    .execute();
  await db.schema
    .createIndex("oauthClient_userId_idx")
    .on("oauthClient")
    .column("userId")
    .execute();

  await db.schema
    .createTable("oauthResource")
    .addColumn("id", "text", (column) => column.primaryKey())
    .addColumn("identifier", "text", (column) => column.notNull().unique())
    .addColumn("name", "text", (column) => column.notNull())
    .addColumn("accessTokenTtl", "integer")
    .addColumn("refreshTokenTtl", "integer")
    .addColumn("signingAlgorithm", "text")
    .addColumn("signingKeyId", "text")
    .addColumn("allowedScopes", "jsonb")
    .addColumn("customClaims", "jsonb")
    .addColumn("dpopBoundAccessTokensRequired", "boolean")
    .addColumn("disabled", "boolean")
    .addColumn("createdAt", "timestamptz")
    .addColumn("updatedAt", "timestamptz")
    .addColumn("policyVersion", "integer")
    .addColumn("metadata", "jsonb")
    .execute();

  await db.schema
    .createTable("oauthClientResource")
    .addColumn("id", "text", (column) => column.primaryKey())
    .addColumn("clientId", "text", (column) =>
      column.notNull().references("oauthClient.clientId").onDelete("cascade"),
    )
    .addColumn("resourceId", "text", (column) =>
      column
        .notNull()
        .references("oauthResource.identifier")
        .onDelete("cascade"),
    )
    .addColumn("metadata", "jsonb")
    .addColumn("createdAt", "timestamptz")
    .execute();
  await db.schema
    .createIndex("oauthClientResource_clientId_idx")
    .on("oauthClientResource")
    .column("clientId")
    .execute();
  await db.schema
    .createIndex("oauthClientResource_resourceId_idx")
    .on("oauthClientResource")
    .column("resourceId")
    .execute();
  await db.schema
    .createIndex("oauthClientResource_clientId_resourceId_uidx")
    .on("oauthClientResource")
    .columns(["clientId", "resourceId"])
    .unique()
    .execute();

  await db.schema
    .createTable("oauthRefreshToken")
    .addColumn("id", "text", (column) => column.primaryKey())
    .addColumn("token", "text", (column) => column.notNull().unique())
    .addColumn("clientId", "text", (column) =>
      column.notNull().references("oauthClient.clientId").onDelete("cascade"),
    )
    .addColumn("sessionId", "text", (column) =>
      column.references("session.id").onDelete("set null"),
    )
    .addColumn("userId", "text", (column) =>
      column.notNull().references("user.id").onDelete("cascade"),
    )
    .addColumn("referenceId", "text")
    .addColumn("authorizationCodeId", "text")
    .addColumn("resources", "jsonb")
    .addColumn("requestedUserInfoClaims", "jsonb")
    .addColumn("expiresAt", "timestamptz", (column) => column.notNull())
    .addColumn("createdAt", "timestamptz", (column) => column.notNull())
    .addColumn("revoked", "timestamptz")
    .addColumn("rotatedAt", "timestamptz")
    .addColumn("rotationReplayResponse", "text")
    .addColumn("rotationReplayExpiresAt", "timestamptz")
    .addColumn("authTime", "timestamptz")
    .addColumn("confirmation", "jsonb")
    .addColumn("scopes", "jsonb", (column) => column.notNull())
    .execute();
  for (const column of [
    "clientId",
    "sessionId",
    "userId",
    "authorizationCodeId",
  ])
    await db.schema
      .createIndex(`oauthRefreshToken_${column}_idx`)
      .on("oauthRefreshToken")
      .column(column)
      .execute();

  await db.schema
    .createTable("oauthAccessToken")
    .addColumn("id", "text", (column) => column.primaryKey())
    .addColumn("token", "text", (column) => column.notNull().unique())
    .addColumn("clientId", "text", (column) =>
      column.notNull().references("oauthClient.clientId").onDelete("cascade"),
    )
    .addColumn("sessionId", "text", (column) =>
      column.references("session.id").onDelete("set null"),
    )
    .addColumn("userId", "text", (column) =>
      column.references("user.id").onDelete("cascade"),
    )
    .addColumn("referenceId", "text")
    .addColumn("authorizationCodeId", "text")
    .addColumn("resources", "jsonb")
    .addColumn("requestedUserInfoClaims", "jsonb")
    .addColumn("refreshId", "text", (column) =>
      column.references("oauthRefreshToken.id").onDelete("cascade"),
    )
    .addColumn("expiresAt", "timestamptz", (column) => column.notNull())
    .addColumn("createdAt", "timestamptz", (column) => column.notNull())
    .addColumn("revoked", "timestamptz")
    .addColumn("confirmation", "jsonb")
    .addColumn("scopes", "jsonb", (column) => column.notNull())
    .execute();
  for (const column of [
    "clientId",
    "sessionId",
    "userId",
    "authorizationCodeId",
    "refreshId",
  ])
    await db.schema
      .createIndex(`oauthAccessToken_${column}_idx`)
      .on("oauthAccessToken")
      .column(column)
      .execute();

  await db.schema
    .createTable("oauthConsent")
    .addColumn("id", "text", (column) => column.primaryKey())
    .addColumn("clientId", "text", (column) =>
      column.notNull().references("oauthClient.clientId").onDelete("cascade"),
    )
    .addColumn("userId", "text", (column) =>
      column.references("user.id").onDelete("cascade"),
    )
    .addColumn("referenceId", "text")
    .addColumn("resources", "jsonb")
    .addColumn("requestedUserInfoClaims", "jsonb")
    .addColumn("scopes", "jsonb", (column) => column.notNull())
    .addColumn("createdAt", "timestamptz", (column) => column.notNull())
    .addColumn("updatedAt", "timestamptz", (column) => column.notNull())
    .execute();
  for (const column of ["clientId", "userId"])
    await db.schema
      .createIndex(`oauthConsent_${column}_idx`)
      .on("oauthConsent")
      .column(column)
      .execute();

  await db.schema
    .createTable("oauthClientAssertion")
    .addColumn("id", "text", (column) => column.primaryKey())
    .addColumn("expiresAt", "timestamptz", (column) => column.notNull())
    .execute();
}

export async function down(db: Kysely<unknown>) {
  for (const table of [
    "oauthClientAssertion",
    "oauthConsent",
    "oauthAccessToken",
    "oauthRefreshToken",
    "oauthClientResource",
    "oauthResource",
    "oauthClient",
    "jwks",
  ])
    await db.schema.dropTable(table).ifExists().execute();
}
