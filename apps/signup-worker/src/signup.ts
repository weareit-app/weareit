import { confirmEmail } from "./confirm-email";
import { signConfirmToken, verifyConfirmToken } from "./confirm-token";

// Double opt-in for the landing site's email list, kept in Resend. Resend's
// API needs a secret key, so the static landing page can't call it; this
// Worker holds the key. It stores nothing: a signup only sends a signed
// confirmation link, and the address joins the Resend segment when the person
// presses "Confirm" on the page that link opens.
//
//   POST /         { email, website } → emails a confirmation link
//   POST /confirm  { token }          → adds the address to the segment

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
}

const RESEND_API = "https://api.resend.com";
const LINK_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

// Resend allows up to 320 characters (resend.com/docs/api-reference/contacts/
// create-contact, checked 2026-11-29). The pattern only catches typos.
const MAX_EMAIL_LENGTH = 320;
const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function handleRequest(
  request: Request,
  config: SignupConfig,
  deps: SignupDeps,
): Promise<Response> {
  const origin = request.headers.get("Origin");
  if (origin !== config.allowedOrigin) return json(403, { error: "forbidden" });
  const cors = {
    "Access-Control-Allow-Origin": config.allowedOrigin,
    Vary: "Origin",
  };

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        ...cors,
        "Access-Control-Allow-Methods": "POST",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400",
      },
    });
  }
  if (request.method !== "POST") {
    return json(405, { error: "method_not_allowed" }, cors);
  }

  const path = new URL(request.url).pathname;
  const body = await readBody(request);
  if (path === "/") return signUp(body, config, deps, cors);
  if (path === "/confirm") return confirm(body, config, deps, cors);
  return json(404, { error: "not_found" }, cors);
}

async function signUp(
  body: Record<string, unknown>,
  config: SignupConfig,
  deps: SignupDeps,
  cors: Record<string, string>,
) {
  // A field people never see; anything in it came from a bot. Answer as if it
  // worked, so the bot learns nothing.
  if (text(body.website)) return json(200, { ok: true }, cors);

  const email = text(body.email).trim();
  if (email.length > MAX_EMAIL_LENGTH || !looksLikeEmail.test(email)) {
    return json(400, { error: "invalid_email" }, cors);
  }

  const token = await signConfirmToken(
    email,
    deps.now() + LINK_LIFETIME_MS,
    config.signingKey,
  );
  const confirmUrl = `${config.allowedOrigin}/confirm?t=${encodeURIComponent(token)}`;
  const message = confirmEmail(confirmUrl);
  const response = await resend(config, deps, "/emails", {
    from: config.fromAddress,
    to: [email],
    ...message,
  });
  if (!response.ok) return unavailable("emails", response.status, cors);
  return json(200, { ok: true }, cors);
}

async function confirm(
  body: Record<string, unknown>,
  config: SignupConfig,
  deps: SignupDeps,
  cors: Record<string, string>,
) {
  const email = await verifyConfirmToken(
    text(body.token),
    deps.now(),
    config.signingKey,
  );
  if (!email) return json(400, { error: "invalid_link" }, cors);

  const created = await resend(config, deps, "/contacts", {
    email,
    segments: [{ id: config.resendSegmentId }],
  });
  if (created.ok) return json(200, { ok: true }, cors);

  // Resend's docs don't say what creating an existing contact does (checked
  // 2026-11-29), so a failed create falls back to adding that contact to the
  // segment (resend.com/docs/api-reference/contacts/add-contact-to-segment).
  const added = await resend(
    config,
    deps,
    `/contacts/${encodeURIComponent(email)}/segments/${encodeURIComponent(config.resendSegmentId)}`,
  );
  if (added.ok) return json(200, { ok: true }, cors);
  return unavailable("contacts", added.status, cors);
}

function resend(
  config: SignupConfig,
  deps: SignupDeps,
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

function unavailable(
  what: string,
  status: number,
  cors: Record<string, string>,
) {
  // The status only: the address stays out of the logs.
  console.error(`Resend ${what} returned ${status}`);
  return json(502, { error: "unavailable" }, cors);
}

async function readBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const parsed: unknown = await request.json();
    return typeof parsed === "object" && parsed !== null
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function json(
  status: number,
  body: Record<string, unknown>,
  headers: Record<string, string> = {},
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, "Content-Type": "application/json" },
  });
}
