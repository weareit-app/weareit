import { emailAddressSchema } from "@it/api-contract/signup";
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { requestConfirmation } from "../../landing/signup-client";
import { signupErrorCopy } from "../../landing/signup-error-copy";
import { Text } from "../text";

type Status = "idle" | "sending" | "sent";

// "Get an email when It opens": sends the address to the signup Worker
// (apps/signup-worker), which emails a link to confirm it (double opt-in; the
// link opens landing/confirm.tsx). The landing page shows this only when
// EXPO_PUBLIC_SIGNUP_URL is set.
export function EmailSignup() {
  const [email, setEmail] = useState("");
  // A field people never see or reach; bots that fill every field fill it.
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!emailAddressSchema.safeParse(email).success) {
      setError(signupErrorCopy("request", "EMAIL_INVALID"));
      return;
    }
    setError(null);
    setStatus("sending");
    const outcome = await requestConfirmation({ email, website });
    if (outcome.isOk) {
      setStatus("sent");
      return;
    }
    setError(signupErrorCopy("request", outcome.error));
    setStatus("idle");
  };

  if (status === "sent") {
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

  const isSending = status === "sending";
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
          disabled={isSending || !email.trim()}
          onPress={() => void submit()}
          className="min-h-12 justify-center self-start rounded-full bg-tide px-6 disabled:opacity-60"
        >
          <Text className="font-ui-semibold text-on-tide">
            {isSending ? "Signing up…" : "Sign up"}
          </Text>
        </Pressable>
      </View>
      {/* On the page before any error, so screen readers announce one. */}
      <View accessibilityLiveRegion="polite">
        {error ? <Text className="text-ink">{error}</Text> : null}
      </View>
      <Text className="text-sm leading-5 text-ink-soft">
        We'll only email you about It. Unsubscribe anytime.
      </Text>
    </View>
  );
}
