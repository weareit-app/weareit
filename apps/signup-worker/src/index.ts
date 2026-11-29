import { createLog } from "@it/log/log";
import { handleRequest } from "./handle-request";
import { parseWorkerEnv } from "./parse-worker-env";
import { createResendEmailList } from "./resend-email-list";

const log = createLog({ level: "info" });

// The Worker's entry point: Cloudflare passes each request to the default
// export's `fetch` handler (developers.cloudflare.com/workers/runtime-apis/
// handlers/fetch, checked 2026-11-29). Bindings are parsed on each request, so
// a missing or short secret throws InvalidWorkerEnvError naming it.
export default {
  fetch(request: Request, env: unknown) {
    const { signup, resend } = parseWorkerEnv(env);
    return handleRequest(request, signup, {
      // Bound to the global object: handed over as a bare value, `fetch`
      // loses its `this`, and Workers then throws "Illegal invocation:
      // function called with incorrect `this` reference" (seen in production
      // 2026-11-29; the fix is re-binding, per developers.cloudflare.com/
      // workers/observability/errors, "Illegal invocation" errors, checked
      // 2026-11-29).
      emailList: createResendEmailList(resend, fetch.bind(globalThis)),
      now: Date.now,
      log,
    });
  },
};
