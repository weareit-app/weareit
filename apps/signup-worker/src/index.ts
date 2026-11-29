// biome-ignore-all lint/style/useNamingConvention: Cloudflare binding names, as set in wrangler.jsonc and by `wrangler secret put`.
import { handleSignup } from "./signup";

interface WorkerEnv {
  RESEND_API_KEY: string;
  RESEND_SEGMENT_ID: string;
  ALLOWED_ORIGIN: string;
}

// The Cloudflare Worker entry point (wrangler.jsonc): a module Worker is a
// default export with a `fetch` handler.
export default {
  fetch(request: Request, env: WorkerEnv) {
    return handleSignup(
      request,
      {
        resendApiKey: env.RESEND_API_KEY,
        resendSegmentId: env.RESEND_SEGMENT_ID,
        allowedOrigin: env.ALLOWED_ORIGIN,
      },
      fetch,
    );
  },
};
