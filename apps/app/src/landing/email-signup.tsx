import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { Text } from "../components/text";
import { appEnv } from "../env";
import { submitSignupForm } from "./submit-signup-form";

// A loose check that catches typos before leaving the page; Buttondown
// checks the address properly.
const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// "Tell me when It opens": an email field that hands the address to the
// Buttondown list. Hidden when EXPO_PUBLIC_SIGNUP_FORM_URL is unset, so a
// build without a list shows no form that can't work.
export function EmailSignup() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const action = appEnv.signupFormUrl;
  if (!action) return null;

  const submit = () => {
    const address = email.trim();
    if (!looksLikeEmail.test(address)) {
      setError("That email address doesn't look complete.");
      return;
    }
    setError(null);
    submitSignupForm(action, address);
  };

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
          onSubmitEditing={submit}
          placeholder="you@example.com"
          value={email}
          className="min-h-12 flex-1 rounded-2xl border border-rule bg-paper-raised px-4 font-ui text-ink"
        />
        <Pressable
          accessibilityRole="button"
          disabled={!email.trim()}
          onPress={submit}
          className="min-h-12 justify-center self-start rounded-full bg-tide px-6 disabled:opacity-60"
        >
          <Text className="font-ui-semibold text-on-tide">Sign up</Text>
        </Pressable>
      </View>
      {error ? (
        <Text accessibilityLiveRegion="polite" className="text-ink">
          {error}
        </Text>
      ) : null}
      <Text className="text-sm leading-5 text-ink-soft">
        We'll write when there's something to try, and now and then about how
        it's going. Your email address goes to Buttondown, the service that
        keeps the list for us, and nowhere else. Every email has a link to
        unsubscribe.
      </Text>
    </View>
  );
}
