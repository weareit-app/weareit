// biome-ignore-all lint/style/useNamingConvention: Cloudflare binding names, as set in wrangler.jsonc and by `wrangler secret put`.
import { handleRequest } from "./signup";

interface WorkerEnv {
  RESEND_API_KEY: string;
  RESEND_SEGMENT_ID: string;
  SIGNUP_SIGNING_KEY: string;
  ALLOWED_ORIGIN: string;
  FROM_ADDRESS: string;
}

// The Cloudflare Worker entry point (wrangler.jsonc): a module Worker is a
// default export with a `fetch` handler.
export default {
  fetch(request: Request, env: WorkerEnv) {
    return handleRequest(
      request,
      {
        resendApiKey: env.RESEND_API_KEY,
        resendSegmentId: env.RESEND_SEGMENT_ID,
        signingKey: env.SIGNUP_SIGNING_KEY,
        allowedOrigin: env.ALLOWED_ORIGIN,
        fromAddress: env.FROM_ADDRESS,
      },
      { fetchResend: fetch, now: Date.now },
    );
  },
};
