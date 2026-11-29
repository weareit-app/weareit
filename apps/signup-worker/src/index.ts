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
      emailList: createResendEmailList(resend, fetch),
      now: Date.now,
      log,
    });
  },
};
