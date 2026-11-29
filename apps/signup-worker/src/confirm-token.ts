// Signed confirmation links, so double opt-in needs no storage: the link
// carries the address and an expiry, and an HMAC-SHA256 signature shows the
// Worker made it. Web Crypto's `crypto.subtle` is a global in Workers
// (developers.cloudflare.com/workers/runtime-apis/web-crypto, HMAC sign and
// verify supported) and in Node, where the tests run
// (nodejs.org/api/webcrypto.html), both checked 2026-11-29.
//
// Token: base64url(JSON {email, expires}) "." base64url(signature).

import { z } from "zod";

// What a token carries once its signature checks out.
const confirmTokenPayloadSchema = z.object({
  email: z.string(),
  // Milliseconds since the epoch.
  expires: z.number(),
});

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export async function signConfirmToken(
  email: string,
  expiresAt: number,
  signingKey: string,
) {
  const payload = toBase64Url(
    encoder.encode(JSON.stringify({ email, expires: expiresAt })),
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    await importKey(signingKey),
    encoder.encode(payload),
  );
  return `${payload}.${toBase64Url(new Uint8Array(signature))}`;
}

// The address, when the token is the Worker's own and hasn't expired; null
// otherwise.
export async function verifyConfirmToken(
  token: string,
  now: number,
  signingKey: string,
): Promise<string | null> {
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return null;
  const signatureBytes = fromBase64Url(signature);
  if (!signatureBytes) return null;
  const isSignedByUs = await crypto.subtle.verify(
    "HMAC",
    await importKey(signingKey),
    signatureBytes,
    encoder.encode(payload),
  );
  if (!isSignedByUs) return null;
  const payloadBytes = fromBase64Url(payload);
  if (!payloadBytes) return null;
  let json: unknown;
  try {
    json = JSON.parse(decoder.decode(payloadBytes));
  } catch {
    return null;
  }
  const parsed = confirmTokenPayloadSchema.safeParse(json);
  if (!parsed.success) return null;
  return now < parsed.data.expires ? parsed.data.email : null;
}

function importKey(signingKey: string) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(signingKey),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

function fromBase64Url(text: string) {
  if (!/^[A-Za-z0-9_-]+$/.test(text)) return null;
  try {
    const binary = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
  } catch {
    // A length no base64 string can have.
    return null;
  }
}
