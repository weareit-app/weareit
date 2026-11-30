import { afterEach, describe, expect, it, vi } from "vitest";
import worker from "./index";

const env = {
  RESEND_API_KEY: "re_test_key",
  RESEND_SEGMENT_ID: "segment-landing",
  SIGNUP_SIGNING_KEY: "a-signing-key-of-at-least-thirty-two-chars",
  ALLOWED_ORIGIN: "https://weareit.app",
  FROM_ADDRESS: "We Are It <hello@weareit.app>",
};

afterEach(() => vi.unstubAllGlobals());

describe("the Worker's entry point", () => {
  it("calls fetch with the global object as `this`, as Workers requires", async () => {
    // Workers' fetch throws "Illegal invocation" when called without its
    // `this` (it did in production, 2026-11-29; developers.cloudflare.com/
    // workers/observability/errors, "Illegal invocation" errors, checked
    // 2026-11-29); Node's doesn't, so this fake checks it the way Workers
    // does.
    const fetch = vi.fn(function (this: unknown) {
      if (this !== globalThis) {
        throw new TypeError("Illegal invocation");
      }
      return Promise.resolve(new Response("{}", { status: 200 }));
    });
    vi.stubGlobal("fetch", fetch);

    const response = await worker.fetch(
      new Request("https://signup.weareit.app/", {
        method: "POST",
        headers: {
          Origin: "https://weareit.app",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: "maya@example.com" }),
      }),
      env,
    );

    expect(response.status).toBe(200);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("answers missing settings as SIGNUP_FAILED with CORS, not an error page", async () => {
    const { SIGNUP_SIGNING_KEY: _missing, ...withoutKey } = env;
    const response = await worker.fetch(
      new Request("https://signup.weareit.app/", {
        method: "POST",
        headers: { Origin: "https://weareit.app" },
        body: "{}",
      }),
      withoutKey,
    );

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "SIGNUP_FAILED" });
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe(
      "https://weareit.app",
    );
  });
});
