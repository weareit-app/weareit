import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { Text } from "../src/components/text";
import { Page } from "../src/components/page";
import { authClient } from "../src/auth/auth-client";
import { placeholderAccountName } from "../src/auth/placeholder-account-name";
import { pageSearch } from "../src/auth/page-search";
import { appSigningIn } from "../src/auth/sign-in-request";

// It's sign-in page, where apps that sign people in with their It account
// (Prove.how) send them. The API server opens it with a signed authorization
// request in the URL; the web auth client passes that request along with the
// sign-in, and the server answers with the app's redirect, which the client
// follows. The first sign-in with an email creates the account, so one sign-in
// is both "create my It account" and "let the app in".
export default function SignInScreen() {
  const router = useRouter();
  const [app] = useState(() => appSigningIn(pageSearch()));
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [notice, setNotice] = useState("");

  async function requestCode() {
    setPending(true);
    setNotice("");
    const normalizedEmail = email.trim().toLowerCase();
    const result = await authClient.emailOtp
      .sendVerificationOtp({ email: normalizedEmail, type: "sign-in" })
      .catch(() => null);
    setPending(false);
    if (!result || result.error) {
      setNotice(
        "We couldn't send a code. Check the email address and try again.",
      );
      return;
    }
    setEmail(normalizedEmail);
    setCodeSent(true);
  }

  async function signIn() {
    setPending(true);
    setNotice("");
    const result = await authClient.signIn
      .emailOtp({ email, otp: otp.trim(), name: placeholderAccountName })
      .catch(() => null);
    if (!result || result.error) {
      setPending(false);
      setNotice("That code didn't work. Check it, or send another code.");
      return;
    }
    // With an app's request, the auth client is already taking the browser
    // back to that app.
    const data: unknown = result.data;
    if (
      typeof data === "object" &&
      data !== null &&
      "redirect" in data &&
      data.redirect === true
    ) {
      setIsLeaving(true);
      return;
    }
    router.replace("/");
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
      title={codeSent ? "Check your email." : "Sign in with your email."}
      description={
        codeSent
          ? `We sent a sign-in code to ${email}. Enter it here to sign in.`
          : "We'll email you a code. If you don't have an It account yet, signing in creates one."
      }
      descriptionStyle="interface"
    >
      {app ? (
        <Text className="max-w-2xl font-ui text-base leading-6 text-ink">
          {app.sharedLine}
        </Text>
      ) : null}
      {!codeSent ? (
        <View className="gap-4">
          <Text className="font-ui-semibold text-ink">Email address</Text>
          <TextInput
            accessibilityLabel="Email address"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            keyboardType="email-address"
            onChangeText={setEmail}
            onSubmitEditing={() => void requestCode()}
            value={email}
            className="min-h-12 rounded-2xl border border-rule bg-paper-raised px-4 font-ui text-ink"
          />
          <Pressable
            accessibilityRole="button"
            disabled={pending || !email.trim()}
            onPress={() => void requestCode()}
            className="min-h-12 self-start justify-center rounded-full bg-tide px-6"
          >
            <Text className="font-ui-semibold text-on-tide">
              {pending ? "Sending code…" : "Email me a code"}
            </Text>
          </Pressable>
        </View>
      ) : (
        <View className="gap-4">
          <Text className="font-ui-semibold text-ink">Eight-digit code</Text>
          <TextInput
            accessibilityLabel="Email sign-in code"
            autoComplete="one-time-code"
            keyboardType="number-pad"
            maxLength={8}
            onChangeText={setOtp}
            onSubmitEditing={() => void signIn()}
            value={otp}
            className="min-h-12 rounded-2xl border border-rule bg-paper-raised px-4 font-ui text-ink"
          />
          <Pressable
            accessibilityRole="button"
            disabled={pending || otp.trim().length !== 8}
            onPress={() => void signIn()}
            className="min-h-12 self-start justify-center rounded-full bg-tide px-6"
          >
            <Text className="font-ui-semibold text-on-tide">
              {pending ? "Signing in…" : "Sign in"}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={pending}
            onPress={() => void requestCode()}
            className="min-h-12 self-start justify-center rounded-full border border-tide px-6"
          >
            <Text className="font-ui-semibold text-tide-deep">
              Send another code
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={pending}
            onPress={() => {
              setCodeSent(false);
              setOtp("");
              setNotice("");
            }}
            className="min-h-12 self-start justify-center"
          >
            <Text className="font-ui-semibold text-tide-deep underline">
              Use a different email
            </Text>
          </Pressable>
        </View>
      )}
      {notice ? (
        <Text accessibilityRole="alert" className="leading-6 text-ink-soft">
          {notice}
        </Text>
      ) : null}
    </Page>
  );
}
