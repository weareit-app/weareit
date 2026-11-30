import {
  confirmSignupRequestSchema,
  requestConfirmationSchema,
  type SignupErrorCode,
  signupPaths,
} from "@it/api-contract/signup";
import type { Log } from "@it/log/log";
import { confirmEmail } from "./confirm-email";
import { signConfirmToken, verifyConfirmToken } from "./confirm-token";
import type { EmailList, EmailListResult } from "./email-list";

// Double opt-in for the landing site's email list. The provider's API needs a
// secret key, so the static landing page can't call it; this Worker holds the
// key. It stores nothing: a signup only sends a signed confirmation link, and
// the address joins the list when the person presses "Confirm my email" on the
// page that link opens. Request and error shapes: `@it/api-contract/signup`;
// the provider sits behind `EmailList`.

export interface SignupConfig {
  // Signs confirmation links; a long random secret.
  signingKey: string;
  // The landing site's origin: the only page allowed to post here, and where
  // confirmation links open (`/confirm`).
  allowedOrigin: string;
  // The confirmation email's sender, on a domain the provider has verified.
  fromAddress: string;
}

export interface SignupDeps {
  emailList: EmailList;
  // Milliseconds since the epoch.
  now: () => number;
  log: Log;
}

// What a request needs once its origin is allowed.
interface RequestContext {
  config: SignupConfig;
  deps: SignupDeps;
  corsHeaders: Record<string, string>;
}

type EmailListOperation = "send_confirmation_email" | "add_subscriber";

const linkLifetimeMs = 7 * 24 * 60 * 60 * 1000;

export async function handleRequest(
  request: Request,
  config: SignupConfig,
  deps: SignupDeps,
): Promise<Response> {
  if (request.headers.get("Origin") !== config.allowedOrigin) {
    return failure(403, "ORIGIN_NOT_ALLOWED");
  }
  const context: RequestContext = {
    config,
    deps,
    corsHeaders: {
      "Access-Control-Allow-Origin": config.allowedOrigin,
      Vary: "Origin",
    },
  };

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        ...context.corsHeaders,
        "Access-Control-Allow-Methods": "POST",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400",
      },
    });
  }

  try {
    return await route(request, context);
  } catch (error) {
    // A bug: logged by the error's name only, so nothing it carries can put
    // the address in the logs.
    deps.log.error("signup_request_failed", { errorName: errorName(error) });
    return signupFailedResponse(request, config.allowedOrigin);
  }
}

// The answer to anything unexpected, as JSON with CORS headers when the
// request comes from the allowed origin, so the page can say what didn't
// happen. Uncaught, the Worker would get Cloudflare's own error page instead:
// error 1101, "Worker threw a JavaScript exception"
// (developers.cloudflare.com/workers/observability/errors, checked
// 2026-11-29), which has no CORS header, so the browser reported a CORS
// failure and the page said it couldn't reach the service (seen in
// production 2026-11-29).
export function signupFailedResponse(
  request: Request,
  allowedOrigin: string | null,
) {
  const isAllowed =
    allowedOrigin !== null && request.headers.get("Origin") === allowedOrigin;
  return failure(
    500,
    "SIGNUP_FAILED",
    isAllowed
      ? { "Access-Control-Allow-Origin": allowedOrigin, Vary: "Origin" }
      : {},
  );
}

export function errorName(error: unknown) {
  return error instanceof Error ? error.name : typeof error;
}

async function route(request: Request, context: RequestContext) {
  const path = new URL(request.url).pathname;
  if (request.method === "POST" && path === signupPaths.requestConfirmation) {
    return requestConfirmation(await readJson(request), context);
  }
  if (request.method === "POST" && path === signupPaths.confirm) {
    return confirm(await readJson(request), context);
  }
  return failure(404, "NOT_FOUND", context.corsHeaders);
}

async function requestConfirmation(body: unknown, context: RequestContext) {
  const { config, deps, corsHeaders } = context;
  const parsed = requestConfirmationSchema.safeParse(body);
  if (!parsed.success) return failure(400, "EMAIL_INVALID", corsHeaders);
  // Anything in the hidden field came from a bot. Answer as if it worked, so
  // the bot learns nothing.
  if (parsed.data.website) return success(corsHeaders);

  const { email } = parsed.data;
  const token = await signConfirmToken(
    email,
    deps.now() + linkLifetimeMs,
    config.signingKey,
  );
  // The token goes after `#`, which browsers don't send to a server, so the
  // address stays out of the static host's request logs.
  const confirmUrl = `${config.allowedOrigin}/confirm#t=${encodeURIComponent(token)}`;
  const sent = await deps.emailList.sendEmail({
    from: config.fromAddress,
    to: email,
    ...confirmEmail(confirmUrl),
  });
  if (!sent.isOk) {
    return emailListFailed(context, "send_confirmation_email", sent);
  }
  return success(corsHeaders);
}

async function confirm(body: unknown, context: RequestContext) {
  const { config, deps, corsHeaders } = context;
  const parsed = confirmSignupRequestSchema.safeParse(body);
  const email = parsed.success
    ? await verifyConfirmToken(parsed.data.token, deps.now(), config.signingKey)
    : null;
  if (!email) return failure(400, "CONFIRM_LINK_INVALID", corsHeaders);

  const added = await deps.emailList.addSubscriber(email);
  if (added.isOk) return success(corsHeaders);
  return emailListFailed(context, "add_subscriber", added);
}

function emailListFailed(
  { deps, corsHeaders }: RequestContext,
  operation: EmailListOperation,
  { status }: EmailListResult,
) {
  // The operation and status only: the address stays out of the logs.
  deps.log.error("email_list_request_failed", { operation, status });
  return failure(502, "EMAIL_LIST_UNAVAILABLE", corsHeaders);
}

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function success(corsHeaders: Record<string, string>) {
  return respond(200, { ok: true }, corsHeaders);
}

function failure(
  status: number,
  code: SignupErrorCode,
  corsHeaders: Record<string, string> = {},
) {
  return respond(status, { error: code }, corsHeaders);
}

function respond(
  status: number,
  body: Record<string, unknown>,
  headers: Record<string, string>,
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, "Content-Type": "application/json" },
  });
}
