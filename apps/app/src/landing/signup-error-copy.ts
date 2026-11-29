import type { SignupOutcome } from "./signup-client";

type SignupFailure = Extract<SignupOutcome, { isOk: false }>["error"];

// The words people see when signing up or confirming fails, keyed by the
// Worker's error code (CODING_STANDARDS.md, "Errors"). Each says what didn't
// happen.
export function signupErrorCopy(
  step: "request" | "confirm",
  error: SignupFailure,
): string {
  if (error === "EMAIL_INVALID") {
    return "That email address doesn't look complete.";
  }
  if (error === "CONFIRM_LINK_INVALID") {
    return "That link didn't work, so you're not on the list yet.";
  }
  if (error === "OFFLINE") {
    return step === "request"
      ? "We couldn't reach our signup service, so no email was sent. Check your connection and try again."
      : "We couldn't reach our signup service, so you're not on the list yet. Check your connection and try again.";
  }
  return step === "request"
    ? "Something went wrong on our end, so no email was sent. Please try again in a few minutes."
    : "Something went wrong on our end, so you're not on the list yet. Please try again in a few minutes.";
}
