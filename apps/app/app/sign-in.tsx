import { useRouter } from "expo-router";
import { useState } from "react";
import { z } from "zod";
import { Text } from "../src/components/text";
import { Page } from "../src/components/page";
import { EmailCodeForm } from "../src/components/email-code-form";
import { appSigningIn } from "../src/auth/app-signing-in";
import { pageSearch } from "../src/auth/page-search";
import { useEmailCode } from "../src/auth/use-email-code";

// What the server answers a sign-in with when an app's authorization request
// came with it: the auth client is already taking the browser to that app.
const appRedirectSchema = z.object({ redirect: z.literal(true) });

// It's sign-in page, where apps that sign people in with their It account
// (Prove.how) send them. The API server opens it with a signed authorization
// request in the URL; the web auth client passes that request along with the
// sign-in, and the server answers with the app's redirect, which the client
// follows. The first sign-in with an email creates the account, so one sign-in
// is both "create my It account" and "let the app in".
export default function SignInScreen() {
  const router = useRouter();
  const [app] = useState(() => appSigningIn(pageSearch()));
  const code = useEmailCode();
  const [isLeaving, setIsLeaving] = useState(false);

  function requestCode() {
    void code.run(
      code.sendCode,
      () => "We couldn't send a code. Check the email address and try again.",
    );
  }

  function signIn() {
    void code.run(
      async () => {
        const answer = await code.signIn();
        if (appRedirectSchema.safeParse(answer).success) setIsLeaving(true);
        else router.replace("/");
      },
      () => "That code didn't work. Check it, or send another code.",
    );
  }

  if (isLeaving)
    return (
      <Page
        title={app ? `Taking you back to ${app.name}.` : "You're signed in."}
        description="You're signed in to It."
        descriptionStyle="interface"
      >
        {null}
      </Page>
    );

  return (
    <Page
      eyebrow={app ? `Sign in to It for ${app.name}` : "Sign in to It"}
      title={code.isCodeSent ? "Check your email." : "Sign in with your email."}
      description={
        code.isCodeSent
          ? `We sent a sign-in code to ${code.email}. Enter it here to sign in.`
          : "We'll email you a code. If you don't have an It account yet, signing in creates one."
      }
      descriptionStyle="interface"
    >
      {app ? (
        <Text className="max-w-2xl font-ui text-base leading-6 text-ink">
          {app.sharedLine}
        </Text>
      ) : null}
      <EmailCodeForm
        isCodeSent={code.isCodeSent}
        email={code.email}
        onEmailChange={code.setEmail}
        otp={code.otp}
        onOtpChange={code.setOtp}
        isPending={code.isPending}
        onRequestCode={requestCode}
        onSubmitCode={signIn}
        submitLabel="Sign in"
        pendingSubmitLabel="Signing in…"
        onChangeEmail={code.changeEmail}
      />
      {code.notice ? (
        <Text accessibilityRole="alert" className="leading-6 text-ink-soft">
          {code.notice}
        </Text>
      ) : null}
    </Page>
  );
}
