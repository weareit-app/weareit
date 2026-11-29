// biome-ignore-all lint/style/useNamingConvention: Cloudflare binding names, as set in wrangler.jsonc and by `wrangler secret put`.
import { z } from "zod";
import type { SignupConfig } from "./handle-request";

// The Worker's bindings: vars from wrangler.jsonc and secrets set with
// `pnpm secret <NAME>` (README.md).
const workerEnvSchema = z.object({
  RESEND_API_KEY: z.string().min(1),
  RESEND_SEGMENT_ID: z.string().min(1),
  SIGNUP_SIGNING_KEY: z.string().min(32),
  ALLOWED_ORIGIN: z.url({ protocol: /^https?$/ }),
  FROM_ADDRESS: z.string().min(1),
});

export class InvalidWorkerEnvError extends Error {
  constructor(error: z.ZodError) {
    // Names each binding and rule, never a value.
    super(`Invalid Worker bindings:\n${z.prettifyError(error)}`);
    this.name = "InvalidWorkerEnvError";
  }
}

// The handler's config, and the Resend key, which only the Resend client sees.
export interface WorkerSettings {
  signup: SignupConfig;
  // A full-access key: Resend's "sending access" keys "can only send emails"
  // (resend.com/docs/api-reference/api-keys/create-api-key, checked
  // 2026-11-29), and confirming adds a contact.
  resendApiKey: string;
}

export function parseWorkerEnv(env: unknown): WorkerSettings {
  const result = workerEnvSchema.safeParse(env);
  if (!result.success) throw new InvalidWorkerEnvError(result.error);
  return {
    signup: {
      resendSegmentId: result.data.RESEND_SEGMENT_ID,
      signingKey: result.data.SIGNUP_SIGNING_KEY,
      allowedOrigin: result.data.ALLOWED_ORIGIN,
      fromAddress: result.data.FROM_ADDRESS,
    },
    resendApiKey: result.data.RESEND_API_KEY,
  };
}
