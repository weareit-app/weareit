// Adds a landing-site signup to the Resend contact list. Resend's API needs a
// secret key, so the static landing page can't call it; this Worker holds the
// key and passes the address on. It stores nothing itself.

export interface SignupConfig {
  // A full-access Resend key: Resend's "sending access" keys "can only send
  // emails" (resend.com/docs/api-reference/api-keys/create-api-key, checked
  // 2026-11-29).
  resendApiKey: string;
  // The segment signups join, so a broadcast can reach them.
  resendSegmentId: string;
  // The landing site's origin, the only page allowed to post here.
  allowedOrigin: string;
}

const RESEND_CONTACTS_URL = "https://api.resend.com/contacts";

// Resend allows up to 320 characters (resend.com/docs/api-reference/contacts/
// create-contact, checked 2026-11-29). The pattern only catches typos.
const MAX_EMAIL_LENGTH = 320;
const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function handleSignup(
  request: Request,
  config: SignupConfig,
  fetchResend: typeof fetch,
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

  const body = await readBody(request);
  // A field people never see; anything in it came from a bot. Answer as if it
  // worked, so the bot learns nothing.
  if (body.website) return json(200, { ok: true }, cors);

  const email = body.email.trim();
  if (email.length > MAX_EMAIL_LENGTH || !looksLikeEmail.test(email)) {
    return json(400, { error: "invalid_email" }, cors);
  }

  const response = await fetchResend(RESEND_CONTACTS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      segments: [{ id: config.resendSegmentId }],
    }),
  });
  if (!response.ok) {
    // The status only: the address stays out of the logs.
    console.error(`Resend contacts returned ${response.status}`);
    return json(502, { error: "unavailable" }, cors);
  }
  return json(200, { ok: true }, cors);
}

async function readBody(request: Request) {
  try {
    const parsed: unknown = await request.json();
    if (typeof parsed !== "object" || parsed === null) return empty;
    const { email, website } = parsed as Record<string, unknown>;
    return {
      email: typeof email === "string" ? email : "",
      website: typeof website === "string" ? website : "",
    };
  } catch {
    return empty;
  }
}

const empty = { email: "", website: "" };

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
