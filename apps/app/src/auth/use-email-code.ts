import { useState } from "react";
import { authClient } from "./auth-client";
import { placeholderAccountName } from "./placeholder-account-name";

// Signing in with an emailed code, as It's sign-in page and the save-progress
// page both do it: send a code to the address, then sign in with it. The first
// sign-in with an address creates the account. Each page words its own
// messages and decides what happens after signing in.
export function useEmailCode() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [notice, setNotice] = useState("");

  // Runs one step with the form disabled; if it throws, shows `failure`'s
  // message for the error.
  async function run(
    step: () => Promise<void>,
    failure: (error: unknown) => string,
  ) {
    setIsPending(true);
    setNotice("");
    try {
      await step();
    } catch (error) {
      setNotice(failure(error));
    } finally {
      setIsPending(false);
    }
  }

  async function sendCode() {
    const normalizedEmail = email.trim().toLowerCase();
    const result = await authClient.emailOtp.sendVerificationOtp({
      email: normalizedEmail,
      type: "sign-in",
    });
    if (result.error) throw new Error(result.error.message);
    setEmail(normalizedEmail);
    setIsCodeSent(true);
  }

  // What the server answered, for the page to read.
  async function signIn(): Promise<unknown> {
    const result = await authClient.signIn.emailOtp({
      email,
      otp: otp.trim(),
      name: placeholderAccountName,
    });
    if (result.error) throw new Error(result.error.message);
    return result.data;
  }

  function changeEmail() {
    setIsCodeSent(false);
    setOtp("");
    setNotice("");
  }

  return {
    email,
    setEmail,
    otp,
    setOtp,
    isCodeSent,
    isPending,
    notice,
    setNotice,
    run,
    sendCode,
    signIn,
    changeEmail,
  };
}
