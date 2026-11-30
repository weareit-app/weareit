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

// The handler's config, and what only the Resend email list sees.
export interface WorkerSettings {
  signup: SignupConfig;
  resend: { apiKey: string; segmentId: string };
}

export function parseWorkerEnv(env: unknown): WorkerSettings {
  const result = workerEnvSchema.safeParse(env);
  if (!result.success) throw new InvalidWorkerEnvError(result.error);
  return {
    signup: {
      signingKey: result.data.SIGNUP_SIGNING_KEY,
      allowedOrigin: result.data.ALLOWED_ORIGIN,
      fromAddress: result.data.FROM_ADDRESS,
    },
    resend: {
      apiKey: result.data.RESEND_API_KEY,
      segmentId: result.data.RESEND_SEGMENT_ID,
    },
  };
}

// Just the allowed origin, for answering with CORS headers when the full
// bindings don't parse (a missing secret, say), so the page can still say
// what didn't happen.
export function readAllowedOrigin(env: unknown): string | null {
  const parsed = workerEnvSchema.pick({ ALLOWED_ORIGIN: true }).safeParse(env);
  return parsed.success ? parsed.data.ALLOWED_ORIGIN : null;
}
