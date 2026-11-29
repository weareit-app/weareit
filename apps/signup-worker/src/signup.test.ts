import { describe, expect, it, vi } from "vitest";
import { handleSignup, type SignupConfig } from "./signup";

const config: SignupConfig = {
  resendApiKey: "re_test_key",
  resendSegmentId: "segment-landing",
  allowedOrigin: "https://weareit.app",
};

function post(body: unknown, origin = config.allowedOrigin) {
  return new Request("https://signup.example/", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function resendReturning(status: number) {
  return vi.fn<typeof fetch>(() =>
    Promise.resolve(new Response("{}", { status })),
  );
}

describe("handleSignup", () => {
  it("adds the address to the Resend segment", async () => {
    const resend = resendReturning(200);
    const response = await handleSignup(
      post({ email: "  maya@example.com " }),
      config,
      resend,
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe(
      "https://weareit.app",
    );
    const [url, init] = resend.mock.calls[0] ?? [];
    expect(url).toBe("https://api.resend.com/contacts");
    expect(init?.headers).toMatchObject({
      Authorization: "Bearer re_test_key",
    });
    const sent = typeof init?.body === "string" ? init.body : "";
    expect(JSON.parse(sent)).toEqual({
      email: "maya@example.com",
      segments: [{ id: "segment-landing" }],
    });
  });

  it("rejects an incomplete address without calling Resend", async () => {
    const resend = resendReturning(200);
    const response = await handleSignup(
      post({ email: "maya@" }),
      config,
      resend,
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "invalid_email" });
    expect(resend).not.toHaveBeenCalled();
  });

  it("rejects a body that isn't JSON", async () => {
    const resend = resendReturning(200);
    const request = new Request("https://signup.example/", {
      method: "POST",
      headers: { Origin: config.allowedOrigin },
      body: "email=maya@example.com",
    });

    expect((await handleSignup(request, config, resend)).status).toBe(400);
    expect(resend).not.toHaveBeenCalled();
  });

  it("answers a filled hidden field as success without calling Resend", async () => {
    const resend = resendReturning(200);
    const response = await handleSignup(
      post({ email: "bot@example.com", website: "https://spam.example" }),
      config,
      resend,
    );

    expect(response.status).toBe(200);
    expect(resend).not.toHaveBeenCalled();
  });

  it("refuses posts from other sites", async () => {
    const resend = resendReturning(200);
    const response = await handleSignup(
      post({ email: "maya@example.com" }, "https://elsewhere.example"),
      config,
      resend,
    );

    expect(response.status).toBe(403);
    expect(resend).not.toHaveBeenCalled();
  });

  it("answers the browser's preflight for the landing site", async () => {
    const preflight = new Request("https://signup.example/", {
      method: "OPTIONS",
      headers: { Origin: config.allowedOrigin },
    });
    const response = await handleSignup(
      preflight,
      config,
      resendReturning(200),
    );

    expect(response.status).toBe(204);
    expect(response.headers.get("Access-Control-Allow-Methods")).toBe("POST");
    expect(response.headers.get("Access-Control-Allow-Headers")).toBe(
      "Content-Type",
    );
  });

  it("reports Resend failing without logging the address", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await handleSignup(
      post({ email: "maya@example.com" }),
      config,
      resendReturning(500),
    );

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "unavailable" });
    expect(error).toHaveBeenCalledWith("Resend contacts returned 500");
    error.mockRestore();
  });
});
