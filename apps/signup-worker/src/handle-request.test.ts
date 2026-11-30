import type { Log } from "@it/log/log";
import { describe, expect, it, vi } from "vitest";
import { signConfirmToken } from "./confirm-token";
import { handleRequest, type SignupConfig } from "./handle-request";
import { createResendEmailList } from "./resend-email-list";

const config: SignupConfig = {
  signingKey: "test-signing-key",
  allowedOrigin: "https://weareit.app",
  fromAddress: "We Are It <hello@weareit.app>",
};
const now = Date.UTC(2026, 10, 29);

function post(path: string, body: unknown, origin = config.allowedOrigin) {
  return new Request(`https://signup.weareit.app${path}`, {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

// A fake Resend answering each call with the next status.
function resendReturning(...statuses: number[]) {
  let call = 0;
  return vi.fn<typeof fetch>(() =>
    Promise.resolve(new Response("{}", { status: statuses[call++] ?? 200 })),
  );
}

function fakeLog() {
  return {
    debug: vi.fn<Log["debug"]>(),
    info: vi.fn<Log["info"]>(),
    warn: vi.fn<Log["warn"]>(),
    error: vi.fn<Log["error"]>(),
  };
}

function run(
  request: Request,
  resend: typeof fetch,
  { at = now, log = fakeLog() }: { at?: number; log?: Log } = {},
) {
  // The real Resend email list over a fake fetch, so the tests see Resend's
  // URLs.
  return handleRequest(request, config, {
    emailList: createResendEmailList(
      { apiKey: "re_test_key", segmentId: "segment-landing" },
      resend,
    ),
    now: () => at,
    log,
  });
}

function expectCors(response: Response) {
  expect(response.headers.get("Access-Control-Allow-Origin")).toBe(
    config.allowedOrigin,
  );
}

function sentBody(resend: ReturnType<typeof resendReturning>, index = 0) {
  const body = resend.mock.calls[index]?.[1]?.body;
  return JSON.parse(typeof body === "string" ? body : "{}") as Record<
    string,
    unknown
  >;
}

describe("requesting a confirmation", () => {
  it("emails a confirmation link and adds nobody yet", async () => {
    const resend = resendReturning(200);
    const response = await run(
      post("/", { email: "  maya@example.com " }),
      resend,
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expectCors(response);
    expect(resend).toHaveBeenCalledTimes(1);
    expect(resend.mock.calls[0]?.[0]).toBe("https://api.resend.com/emails");
    expect(resend.mock.calls[0]?.[1]?.headers).toMatchObject({
      Authorization: "Bearer re_test_key",
    });
    const email = sentBody(resend);
    expect(email).toMatchObject({
      from: "We Are It <hello@weareit.app>",
      to: ["maya@example.com"],
      subject: "Confirm your email for We Are It",
    });
    // After `#`, so the static host never receives the address.
    expect(String(email.text)).toMatch(
      /https:\/\/weareit\.app\/confirm#t=[\w.%-]+/,
    );
  });

  it("rejects an incomplete address without calling Resend", async () => {
    const resend = resendReturning(200);
    const response = await run(post("/", { email: "maya@" }), resend);

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "EMAIL_INVALID" });
    expect(resend).not.toHaveBeenCalled();
  });

  it("rejects a body that isn't JSON", async () => {
    const resend = resendReturning(200);
    const request = new Request("https://signup.weareit.app/", {
      method: "POST",
      headers: { Origin: config.allowedOrigin },
      body: "email=maya@example.com",
    });
    const response = await run(request, resend);

    expect(await response.json()).toEqual({ error: "EMAIL_INVALID" });
    expect(resend).not.toHaveBeenCalled();
  });

  it("answers a filled hidden field as success without calling Resend", async () => {
    const resend = resendReturning(200);
    const response = await run(
      post("/", { email: "bot@example.com", website: "https://spam.example" }),
      resend,
    );

    expect(response.status).toBe(200);
    expect(resend).not.toHaveBeenCalled();
  });

  it("logs Resend failing by operation and status, not the address", async () => {
    const log = fakeLog();
    const response = await run(
      post("/", { email: "maya@example.com" }),
      resendReturning(500),
      { log },
    );

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "EMAIL_LIST_UNAVAILABLE" });
    expect(log.error).toHaveBeenCalledWith("email_list_request_failed", {
      operation: "send_confirmation_email",
      status: 500,
    });
  });
});

describe("confirming", () => {
  async function linkToken(at = now) {
    const resend = resendReturning(200);
    await run(post("/", { email: "maya@example.com" }), resend, { at });
    const link = /confirm#t=([\w.%-]+)/.exec(String(sentBody(resend).text));
    return decodeURIComponent(link?.[1] ?? "");
  }

  it("adds the address from the emailed link to the segment", async () => {
    const token = await linkToken();
    const resend = resendReturning(200);
    const response = await run(post("/confirm", { token }), resend);

    expect(response.status).toBe(200);
    expect(resend.mock.calls[0]?.[0]).toBe("https://api.resend.com/contacts");
    expect(sentBody(resend)).toEqual({
      email: "maya@example.com",
      segments: [{ id: "segment-landing" }],
    });
  });

  it("adds an existing contact to the segment when creating it fails", async () => {
    const token = await linkToken();
    const resend = resendReturning(422, 200);
    const response = await run(post("/confirm", { token }), resend);

    expect(response.status).toBe(200);
    expect(resend.mock.calls[1]?.[0]).toBe(
      "https://api.resend.com/contacts/maya%40example.com/segments/segment-landing",
    );
  });

  it("logs a failed add by operation and status", async () => {
    const token = await linkToken();
    const log = fakeLog();
    const response = await run(
      post("/confirm", { token }),
      resendReturning(422, 500),
      { log },
    );

    expect(response.status).toBe(502);
    expect(log.error).toHaveBeenCalledWith("email_list_request_failed", {
      operation: "add_subscriber",
      status: 500,
    });
  });

  it("refuses a link older than seven days", async () => {
    const token = await linkToken();
    const resend = resendReturning(200);
    const eightDays = now + 8 * 24 * 60 * 60 * 1000;
    const response = await run(post("/confirm", { token }), resend, {
      at: eightDays,
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "CONFIRM_LINK_INVALID" });
    expect(resend).not.toHaveBeenCalled();
  });

  it("refuses a token the Worker didn't sign", async () => {
    const token = await signConfirmToken("eve@example.com", now + 1000, "x");
    const resend = resendReturning(200);
    const response = await run(post("/confirm", { token }), resend);

    expect(await response.json()).toEqual({ error: "CONFIRM_LINK_INVALID" });
    expect(resend).not.toHaveBeenCalled();
  });

  it("refuses a request with no token", async () => {
    const response = await run(post("/confirm", {}), resendReturning(200));
    expect(await response.json()).toEqual({ error: "CONFIRM_LINK_INVALID" });
  });
});

describe("requests", () => {
  it("answers Resend being unreachable as an ordinary 502, logged without the address", async () => {
    const log = fakeLog();
    const unreachable = vi.fn<typeof fetch>(() =>
      Promise.reject(new TypeError("network down")),
    );
    const response = await run(
      post("/", { email: "maya@example.com" }),
      unreachable,
      { log },
    );

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "EMAIL_LIST_UNAVAILABLE" });
    expectCors(response);
    expect(log.error).toHaveBeenCalledWith("email_list_request_failed", {
      operation: "send_confirmation_email",
      status: 0,
    });
  });

  it("answers a bug as SIGNUP_FAILED with CORS, logged by the error's name only", async () => {
    const log = fakeLog();
    const response = await handleRequest(
      post("/", { email: "maya@example.com" }),
      config,
      {
        emailList: {
          sendEmail: () => {
            throw new RangeError("maya@example.com broke something");
          },
          addSubscriber: () => Promise.resolve({ isOk: true, status: 200 }),
        },
        now: () => now,
        log,
      },
    );

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "SIGNUP_FAILED" });
    expectCors(response);
    expect(log.error).toHaveBeenCalledWith("signup_request_failed", {
      errorName: "RangeError",
    });
  });

  it("refuses posts from other sites", async () => {
    const resend = resendReturning(200);
    const response = await run(
      post("/", { email: "maya@example.com" }, "https://elsewhere.example"),
      resend,
    );

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: "ORIGIN_NOT_ALLOWED" });
    expect(resend).not.toHaveBeenCalled();
  });

  it("answers the browser's preflight for the landing site", async () => {
    const preflight = new Request("https://signup.weareit.app/confirm", {
      method: "OPTIONS",
      headers: { Origin: config.allowedOrigin },
    });
    const response = await run(preflight, resendReturning(200));

    expect(response.status).toBe(204);
    expect(response.headers.get("Access-Control-Allow-Methods")).toBe("POST");
    expect(response.headers.get("Access-Control-Allow-Headers")).toBe(
      "Content-Type",
    );
  });

  it("answers other paths and methods with NOT_FOUND", async () => {
    const other = await run(
      post("/other", { email: "maya@example.com" }),
      resendReturning(200),
    );
    const get = await run(
      new Request("https://signup.weareit.app/", {
        headers: { Origin: config.allowedOrigin },
      }),
      resendReturning(200),
    );

    expect(other.status).toBe(404);
    expect(await get.json()).toEqual({ error: "NOT_FOUND" });
  });
});
