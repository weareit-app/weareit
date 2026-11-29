import {
  type ConfirmSignupRequest,
  type RequestConfirmationInput,
  type SignupErrorCode,
  signupErrorSchema,
  signupPaths,
} from "@it/api-contract/signup";
import { appEnv } from "../env";

// Calls to the signup Worker (apps/signup-worker) at EXPO_PUBLIC_SIGNUP_URL.
// Each resolves to an outcome rather than throwing, so a screen maps one code
// to its words (`signup-error-copy.ts`).

export type SignupFailure = SignupErrorCode | "OFFLINE";
export type SignupOutcome =
  | { isOk: true }
  | { isOk: false; error: SignupFailure };

export function isSignupAvailable() {
  return appEnv.signupUrl !== null;
}

export function requestConfirmation(body: RequestConfirmationInput) {
  return post(signupPaths.requestConfirmation, body);
}

export function confirmSignup(body: ConfirmSignupRequest) {
  return post(signupPaths.confirm, body);
}

// The two calls' types, for components that take them as props, so stories
// and tests can pass fakes without importing the client's environment.
export type RequestConfirmation = typeof requestConfirmation;
export type ConfirmSignup = typeof confirmSignup;

async function post(path: string, body: object): Promise<SignupOutcome> {
  const base = appEnv.signupUrl;
  if (!base) return { isOk: false, error: "EMAIL_LIST_UNAVAILABLE" };
  let response: Response;
  try {
    response = await fetch(new URL(path, base), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return { isOk: false, error: "OFFLINE" };
  }
  if (response.ok) return { isOk: true };
  const parsed = signupErrorSchema.safeParse(
    await response.json().catch(() => null),
  );
  return {
    isOk: false,
    error: parsed.success ? parsed.data.error : "EMAIL_LIST_UNAVAILABLE",
  };
}
