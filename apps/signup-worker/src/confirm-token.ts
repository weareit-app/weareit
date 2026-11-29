// Signed confirmation links, so double opt-in needs no storage: the link
// carries the address and an expiry, and an HMAC-SHA256 signature (Web Crypto,
// built into Workers and Node) shows the Worker made it.
//
// Token: base64url(JSON {email, expires}) "." base64url(signature).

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
  // `verify` compares in constant time.
  const valid = await crypto.subtle.verify(
    "HMAC",
    await importKey(signingKey),
    signatureBytes,
    encoder.encode(payload),
  );
  if (!valid) return null;
  const payloadBytes = fromBase64Url(payload);
  if (!payloadBytes) return null;
  try {
    const parsed: unknown = JSON.parse(decoder.decode(payloadBytes));
    if (typeof parsed !== "object" || parsed === null) return null;
    const { email, expires } = parsed as Record<string, unknown>;
    if (typeof email !== "string" || typeof expires !== "number") return null;
    return now < expires ? email : null;
  } catch {
    return null;
  }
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
