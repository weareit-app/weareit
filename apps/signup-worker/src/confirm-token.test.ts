import { describe, expect, it } from "vitest";
import { signConfirmToken, verifyConfirmToken } from "./confirm-token";

const key = "test-signing-key";
const now = Date.UTC(2026, 10, 29);

describe("confirmation tokens", () => {
  it("round-trips the address before it expires", async () => {
    const token = await signConfirmToken("maya@example.com", now + 1000, key);
    expect(await verifyConfirmToken(token, now, key)).toBe("maya@example.com");
  });

  it("rejects an expired token", async () => {
    const token = await signConfirmToken("maya@example.com", now, key);
    expect(await verifyConfirmToken(token, now, key)).toBeNull();
  });

  it("rejects a token signed with another key", async () => {
    const token = await signConfirmToken("maya@example.com", now + 1000, "x");
    expect(await verifyConfirmToken(token, now, key)).toBeNull();
  });

  it("rejects a token whose address was changed", async () => {
    const token = await signConfirmToken("maya@example.com", now + 1000, key);
    const [, signature] = token.split(".");
    const forged = btoa(
      JSON.stringify({ email: "eve@example.com", expires: now + 1000 }),
    ).replace(/=+$/, "");
    expect(await verifyConfirmToken(`${forged}.${signature}`, now, key)).toBe(
      null,
    );
  });

  it("rejects malformed tokens", async () => {
    for (const token of ["", "abc", "a.b.c", "a!.b", "a.b!"]) {
      expect(await verifyConfirmToken(token, now, key)).toBeNull();
    }
  });
});
