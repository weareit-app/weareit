import { useState } from "react";
import type { SignupFailure, SignupOutcome } from "./signup-client";

// One signup step's progress, shared by the signup form and the confirm page:
// sending, done, or what went wrong.
export function useSignupStep() {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [failure, setFailure] = useState<SignupFailure | null>(null);

  const submit = async (send: () => Promise<SignupOutcome>) => {
    setFailure(null);
    setStatus("sending");
    const outcome = await send();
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
    fail: setFailure,
    submit,
  };
}
