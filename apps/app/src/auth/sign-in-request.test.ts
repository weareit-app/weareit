import { describe, expect, it } from "vitest";
import { appSigningIn } from "./sign-in-request";

describe("appSigningIn", () => {
  it("names Prove.how for its signed authorization request", () => {
    expect(
      appSigningIn("?client_id=prove-how-desktop&scope=openid&sig=abc")?.name,
    ).toBe("Prove.how");
  });

  it("names no app without the server's signature", () => {
    expect(appSigningIn("?client_id=prove-how-desktop")).toBeNull();
  });

  it("names no app for a client it doesn't know", () => {
    expect(appSigningIn("?client_id=toString&sig=abc")).toBeNull();
    expect(appSigningIn("?client_id=other-app&sig=abc")).toBeNull();
  });

  it("names no app on a plain visit", () => {
    expect(appSigningIn("")).toBeNull();
  });
});
