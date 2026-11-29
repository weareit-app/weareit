import type { SignupStep } from "@it/api-contract/signup";
import type { SignupFailure } from "./signup-client";

// What hasn't happened when each step fails.
const whatDidNotHappen: Record<SignupStep, string> = {
  requestConfirmation: "so no email was sent",
  confirm: "so you're not on the list yet",
};

// The words people see when a signup step fails, keyed by the Worker's error
// code (CODING_STANDARDS.md, "Errors"). Each says what didn't happen.
export function signupErrorCopy(
  step: SignupStep,
  failure: SignupFailure,
): string {
  if (failure === "EMAIL_INVALID") {
    return "That email address doesn't look complete.";
  }
  if (failure === "CONFIRM_LINK_INVALID") {
    return "That link didn't work, so you're not on the list yet.";
  }
  if (failure === "OFFLINE") {
    return `We couldn't reach our signup service, ${whatDidNotHappen[step]}. Check your connection and try again.`;
  }
  return `Something went wrong on our end, ${whatDidNotHappen[step]}. Please try again in a few minutes.`;
}
