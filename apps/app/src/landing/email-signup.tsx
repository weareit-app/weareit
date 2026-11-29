import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { Text } from "../components/text";
import { appEnv } from "../env";

// A loose check that catches typos before sending; the signup Worker checks
// again.
const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Status = "idle" | "sending" | "done";

// "Get an email when It opens": sends the address to the signup Worker
// (apps/signup-worker), which adds it to the Resend list. Hidden when
// EXPO_PUBLIC_SIGNUP_URL is unset, so a build without the Worker shows no
// form that can't work.
export function EmailSignup() {
  const [email, setEmail] = useState("");
  // A field people never see or reach; bots that fill every field fill it.
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const signupUrl = appEnv.signupUrl;
  if (!signupUrl) return null;

  const submit = async () => {
    const address = email.trim();
    if (!looksLikeEmail.test(address)) {
      setError("That email address doesn't look complete.");
      return;
    }
    setError(null);
    setStatus("sending");
    try {
      const response = await fetch(signupUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: address, website }),
      });
      if (response.ok) {
        setStatus("done");
        return;
      }
      setError(
        response.status === 400
          ? "That email address doesn't look complete."
          : "Something went wrong on our end. Please try again in a few minutes.",
      );
    } catch {
      setError(
        "We couldn't reach the signup service. Check your connection and try again.",
      );
    }
    setStatus("idle");
  };

  if (status === "done") {
    return (
      <View className="w-full gap-2" accessibilityLiveRegion="polite">
        <Text className="font-ui-semibold text-lg text-ink">
          Thanks. We'll be in touch.
        </Text>
        <Text className="text-sm leading-5 text-ink-soft">
          We'll only email you about It. Unsubscribe anytime.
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
