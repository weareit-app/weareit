import { afterEach, describe, expect, it, vi } from "vitest";
import { confirmSignup, requestConfirmation } from "./signup-client";

vi.mock("../env", () => ({
  appEnv: { signupUrl: "https://signup.weareit.app/" },
}));

function respond(status: number, body: unknown) {
  const fetch = vi.fn((_url: URL, _init: RequestInit) =>
    Promise.resolve(new Response(JSON.stringify(body), { status })),
  );
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

afterEach(() => vi.unstubAllGlobals());

describe("signup client", () => {
  it("posts a confirmation request to the Worker", async () => {
    const fetch = respond(200, { ok: true });

    expect(
      await requestConfirmation({ email: "maya@example.com", website: "" }),
    ).toEqual({ isOk: true });
    const [url, init] = fetch.mock.calls[0] ?? [];
    expect(String(url)).toBe("https://signup.weareit.app/");
    expect(init?.method).toBe("POST");
  });

  it("posts a confirmation to /confirm", async () => {
    const fetch = respond(200, { ok: true });
    await confirmSignup({ token: "signed.token" });
    expect(String(fetch.mock.calls[0]?.[0])).toBe(
      "https://signup.weareit.app/confirm",
    );
  });

  it("reads the Worker's error code", async () => {
    respond(400, { error: "CONFIRM_LINK_INVALID" });
    expect(await confirmSignup({ token: "old" })).toEqual({
      isOk: false,
      error: "CONFIRM_LINK_INVALID",
    });
  });

  it("treats an answer it can't read as the list being unavailable", async () => {
    respond(500, "<html>");
    expect(await confirmSignup({ token: "x" })).toEqual({
      isOk: false,
      error: "EMAIL_LIST_UNAVAILABLE",
    });
  });

  it("reports being offline when the Worker can't be reached", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.reject(new TypeError("offline"))),
    );
    expect(await confirmSignup({ token: "x" })).toEqual({
      isOk: false,
      error: "OFFLINE",
    });
  });
});
