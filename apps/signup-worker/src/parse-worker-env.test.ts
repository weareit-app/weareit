import { describe, expect, it } from "vitest";
import { InvalidWorkerEnvError, parseWorkerEnv } from "./parse-worker-env";

const bindings = {
  RESEND_API_KEY: "re_test_key",
  RESEND_SEGMENT_ID: "segment-landing",
  SIGNUP_SIGNING_KEY: "a-signing-key-of-at-least-thirty-two-chars",
  ALLOWED_ORIGIN: "https://weareit.app",
  FROM_ADDRESS: "We Are It <hello@weareit.app>",
};

describe("parseWorkerEnv", () => {
  it("maps the bindings to the handler's config and the Resend key", () => {
    expect(parseWorkerEnv(bindings)).toEqual({
      signup: {
        resendSegmentId: "segment-landing",
        signingKey: "a-signing-key-of-at-least-thirty-two-chars",
        allowedOrigin: "https://weareit.app",
        fromAddress: "We Are It <hello@weareit.app>",
      },
      resendApiKey: "re_test_key",
    });
  });

  it("names a missing secret without showing any value", () => {
    const { RESEND_API_KEY: _missing, ...rest } = bindings;
    expect(() => parseWorkerEnv(rest)).toThrow(InvalidWorkerEnvError);
    expect(() => parseWorkerEnv(rest)).toThrow(/RESEND_API_KEY/);
    expect(() => parseWorkerEnv(rest)).not.toThrow(/re_test_key/);
  });

  it("refuses a short signing key", () => {
    expect(() =>
      parseWorkerEnv({ ...bindings, SIGNUP_SIGNING_KEY: "short" }),
    ).toThrow(/SIGNUP_SIGNING_KEY/);
  });
});
