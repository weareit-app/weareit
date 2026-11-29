import { appEnv } from "../env";

// Calls to the signup Worker (apps/signup-worker) at EXPO_PUBLIC_SIGNUP_URL:
// `""` signs up, `"confirm"` confirms an emailed link.
export function postToSignup(
  path: "" | "confirm",
  body: Record<string, string>,
) {
  const base = appEnv.signupUrl;
  if (!base) throw new Error("EXPO_PUBLIC_SIGNUP_URL is not set");
  return fetch(new URL(path, base), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export const SIGNUP_UNAVAILABLE =
  "Something went wrong on our end. Please try again in a few minutes.";
export const SIGNUP_OFFLINE =
  "We couldn't reach the signup service. Check your connection and try again.";
