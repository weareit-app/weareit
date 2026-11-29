import { useRef, useState } from "react";
import type { SignupFailure, SignupOutcome } from "./signup-client";

// One signup step's progress, shared by the signup form and the confirm page:
// sending, done, or what went wrong.
export function useSignupStep() {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [failure, setFailure] = useState<SignupFailure | null>(null);
  // Set at once, before React re-renders: pressing Enter twice in a field
  // must not send twice.
  const isInFlight = useRef(false);

  const submit = async (send: () => Promise<SignupOutcome>) => {
    if (isInFlight.current) return;
    isInFlight.current = true;
    setFailure(null);
    setStatus("sending");
    const outcome = await send();
    isInFlight.current = false;
    if (outcome.isOk) {
      setStatus("done");
      return;
    }
    setFailure(outcome.error);
    setStatus("idle");
  };

  return {
    isSending: status === "sending",
    isDone: status === "done",
    failure,
    // A failure found on the page, before anything is sent.
    failBeforeSending: (found: SignupFailure) => setFailure(found),
    // Once the person fixes what was wrong, before sending again.
    clearFailure: () => setFailure(null),
    submit,
  };
}
