import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { Text } from "../components/text";
import { appEnv } from "../env";
import { postToSignup, SIGNUP_OFFLINE, SIGNUP_UNAVAILABLE } from "./signup-api";

// A loose check that catches typos before sending; the signup Worker checks
// again.
const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Status = "idle" | "sending" | "done";

// "Get an email when It opens": sends the address to the signup Worker
// (apps/signup-worker), which emails a link to confirm it (double opt-in;
// the confirm page is landing/confirm.tsx). Hidden when
// EXPO_PUBLIC_SIGNUP_URL is unset, so a build without the Worker shows no
// form that can't work.
export function EmailSignup() {
  const [email, setEmail] = useState("");
  // A field people never see or reach; bots that fill every field fill it.
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  if (!appEnv.signupUrl) return null;

  const submit = async () => {
    const address = email.trim();
    if (!looksLikeEmail.test(address)) {
      setError("That email address doesn't look complete.");
      return;
    }
    setError(null);
    setStatus("sending");
    try {
      const response = await postToSignup("", { email: address, website });
      if (response.ok) {
        setStatus("done");
        return;
      }
      setError(
        response.status === 400
          ? "That email address doesn't look complete."
          : SIGNUP_UNAVAILABLE,
      );
    } catch {
      setError(SIGNUP_OFFLINE);
    }
    setStatus("idle");
  };

  if (status === "done") {
    return (
      <View className="w-full gap-2" accessibilityLiveRegion="polite">
        <Text className="font-ui-semibold text-lg text-ink">
          Check your email.
        </Text>
        <Text className="leading-6 text-ink">
          We sent a link to {email.trim()}. Open it and press Confirm, and
          you're on the list. The link works for seven days.
        </Text>
      </View>
    );
  }

  const sending = status === "sending";
  return (
    <View className="w-full gap-3">
      <Text className="font-ui-semibold text-ink">
        Get an email when It opens
      </Text>
      <View className="w-full flex-col gap-3 sm:flex-row">
        <TextInput
          accessibilityLabel="Email address"
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          inputMode="email"
          keyboardType="email-address"
          onChangeText={setEmail}
          onSubmitEditing={() => void submit()}
          placeholder="you@example.com"
          value={email}
          className="min-h-12 flex-1 rounded-2xl border border-rule bg-paper-raised px-4 font-ui text-ink"
        />
        <TextInput
          aria-hidden
          tabIndex={-1}
          autoComplete="off"
          importantForAccessibility="no-hide-descendants"
          onChangeText={setWebsite}
          value={website}
          className="absolute -left-[9999px] h-px w-px opacity-0"
        />
        <Pressable
          accessibilityRole="button"
          disabled={sending || !email.trim()}
          onPress={() => void submit()}
          className="min-h-12 justify-center self-start rounded-full bg-tide px-6 disabled:opacity-60"
        >
          <Text className="font-ui-semibold text-on-tide">
            {sending ? "Signing up…" : "Sign up"}
          </Text>
        </Pressable>
      </View>
      {error ? (
        <Text accessibilityLiveRegion="polite" className="text-ink">
          {error}
        </Text>
      ) : null}
      <Text className="text-sm leading-5 text-ink-soft">
        We'll only email you about It. Unsubscribe anytime.
      </Text>
    </View>
  );
}
