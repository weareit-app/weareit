import type { SignupOutcome } from "./signup-client";

// Stand-ins for the signup client's calls in stories and tests, which don't
// call the signup Worker. Wrap in `fn()` or `jest.fn()` to watch the calls.
export function answering(outcome: SignupOutcome) {
  return (_body: unknown): Promise<SignupOutcome> => Promise.resolve(outcome);
}
