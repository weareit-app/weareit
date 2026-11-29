import {
  confirmSignupSchema,
  requestConfirmationSchema,
  type SignupErrorCode,
  signupPaths,
} from "@it/api-contract/signup";
import type { Log } from "@it/log/log";
import { confirmEmail } from "./confirm-email";
import { signConfirmToken, verifyConfirmToken } from "./confirm-token";

// Double opt-in for the landing site's email list, kept in Resend. Resend's
// API needs a secret key, so the static landing page can't call it; this
// Worker holds the key. It stores nothing: a signup only sends a signed
// confirmation link, and the address joins the Resend segment when the person
// presses "Confirm my email" on the page that link opens. Request and error
// shapes: `@it/api-contract/signup`.

export interface SignupConfig {
  // A full-access Resend key: Resend's "sending access" keys "can only send
  // emails" (resend.com/docs/api-reference/api-keys/create-api-key, checked
  // 2026-11-29), and confirming adds a contact.
  resendApiKey: string;
  // The segment confirmed addresses join, so a broadcast can reach them.
  resendSegmentId: string;
  // Signs confirmation links; a long random secret.
  signingKey: string;
  // The landing site's origin: the only page allowed to post here, and where
  // confirmation links open (`/confirm`).
  allowedOrigin: string;
  // The confirmation email's sender, on a domain verified in Resend.
  fromAddress: string;
}

export interface SignupDeps {
  fetchResend: typeof fetch;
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

type ResendOperation = "send_confirmation_email" | "add_contact";

const RESEND_API = "https://api.resend.com";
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
  const response = await callResend(context, "/emails", {
    from: config.fromAddress,
    to: [email],
    ...confirmEmail(confirmUrl),
  });
  if (!response.ok) {
    return resendFailed(context, "send_confirmation_email", response.status);
  }
  return success(corsHeaders);
}

async function confirm(body: unknown, context: RequestContext) {
  const { config, deps, corsHeaders } = context;
  const parsed = confirmSignupSchema.safeParse(body);
  const email = parsed.success
    ? await verifyConfirmToken(parsed.data.token, deps.now(), config.signingKey)
    : null;
  if (!email) return failure(400, "CONFIRM_LINK_INVALID", corsHeaders);

  const created = await callResend(context, "/contacts", {
    email,
    segments: [{ id: config.resendSegmentId }],
  });
  if (created.ok) return success(corsHeaders);

  // Resend's docs don't say what creating an existing contact does (checked
  // 2026-11-29), so a failed create falls back to adding that contact to the
  // segment (resend.com/docs/api-reference/contacts/add-contact-to-segment).
  // A contact who unsubscribed stays unsubscribed, and Resend sends them no
  // broadcasts (resend.com/docs/dashboard/contacts/managing-unsubscribe-list,
  // checked 2026-11-29), so pressing an old link can't sign them back up.
  const added = await callResend(
    context,
    `/contacts/${encodeURIComponent(email)}/segments/${encodeURIComponent(config.resendSegmentId)}`,
  );
  if (added.ok) return success(corsHeaders);
  return resendFailed(context, "add_contact", added.status);
}

function callResend(
  { config, deps }: RequestContext,
  path: string,
  body?: Record<string, unknown>,
) {
  return deps.fetchResend(`${RESEND_API}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.resendApiKey}`,
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

function resendFailed(
  { deps, corsHeaders }: RequestContext,
  operation: ResendOperation,
  status: number,
) {
  // The operation and status only: the address stays out of the logs.
  deps.log.error("resend_request_failed", { operation, status });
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
