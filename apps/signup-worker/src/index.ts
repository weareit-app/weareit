import { createLog } from "@it/log/log";
import { handleRequest } from "./handle-request";
import { parseWorkerEnv } from "./parse-worker-env";

const log = createLog({ level: "info" });

// The Cloudflare Worker entry point (wrangler.jsonc): a module Worker is a
// default export with a `fetch` handler. Bindings are parsed on each request,
// so a missing secret fails loudly in the Worker's logs.
export default {
  fetch(request: Request, env: unknown) {
    return handleRequest(request, parseWorkerEnv(env), {
      fetchResend: fetch,
      now: Date.now,
      log,
    });
  },
};
