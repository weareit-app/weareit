import { createLog } from "@it/log/log";
import {
  errorName,
  handleRequest,
  signupFailedResponse,
} from "./handle-request";
import {
  InvalidWorkerEnvError,
  parseWorkerEnv,
  readAllowedOrigin,
} from "./parse-worker-env";
import { createResendEmailList } from "./resend-email-list";

const log = createLog({ level: "info" });

// The Worker's entry point: Cloudflare passes each request to the default
// export's `fetch` handler (developers.cloudflare.com/workers/runtime-apis/
// handlers/fetch, checked 2026-11-29).
export default {
  fetch(request: Request, env: unknown) {
    let settings: ReturnType<typeof parseWorkerEnv>;
    try {
      settings = parseWorkerEnv(env);
    } catch (error) {
      // A missing or invalid binding. The message names each binding and
      // rule, never a value (parse-worker-env.ts).
      log.error("worker_env_invalid", {
        errorName: errorName(error),
        ...(error instanceof InvalidWorkerEnvError
          ? { message: error.message }
          : {}),
      });
      return signupFailedResponse(request, readAllowedOrigin(env));
    }
    const { signup, resend } = settings;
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
