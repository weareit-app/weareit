import { emailAddressSchema } from "@it/api-contract/signup";
import { useState } from "react";
import { TextInput, View } from "react-native";
import type { RequestConfirmation } from "../../landing/signup-client";
import { signupErrorCopy } from "../../landing/signup-error-copy";
import { signupLabels } from "../../landing/signup-labels";
import { useFocusWhen } from "../../landing/use-focus-when";
import { useSignupStep } from "../../landing/use-signup-step";
import { useTokenColor } from "../../theme/use-token-color";
import { Text } from "../text";
import { TideButton } from "./tide-button";

// "Sign up for updates about It.": asks for a confirmation email (double opt-in;
// its link opens landing/confirm.tsx). The landing page passes
// `requestConfirmation` from the signup client; stories and tests pass fakes.
export function EmailSignup({
  requestConfirmation,
}: {
  requestConfirmation: RequestConfirmation;
}) {
  const [email, setEmail] = useState("");
  // A field people never see or reach; bots that fill every field fill it.
  const [website, setWebsite] = useState("");
  const step = useSignupStep();
  const sentRef = useFocusWhen(step.isDone);
  // Fainter than typed text, so the example address doesn't read as filled in.
  const placeholderColor = useTokenColor("--color-ink-faint", "#727374");

  // The address itself is the problem, so the field shows it too.
  const isEmailInvalid = step.failure === "EMAIL_INVALID";

  const submit = () => {
    if (!emailAddressSchema.safeParse(email).success) {
      step.failBeforeSending("EMAIL_INVALID");
      return;
    }
    void step.submit(() => requestConfirmation({ email, website }));
  };

  return (
    // The heading and the note sit the same distance from the field, 24 points;
    // an error appears just under the field, between them.
    <View className="w-full">
      {step.isDone ? null : (
        <>
          <Text className="mb-6 text-center font-ui-semibold text-lg text-ink">
            Sign up for updates about It.
          </Text>
          <View className="w-full flex-col gap-3 sm:flex-row">
            <TextInput
              accessibilityLabel="Email address"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              inputMode="email"
              keyboardType="email-address"
              onChangeText={(next) => {
                setEmail(next);
                if (isEmailInvalid) step.clearFailure();
              }}
              onSubmitEditing={submit}
              aria-invalid={isEmailInvalid}
              placeholder="you@example.com"
              placeholderTextColor={placeholderColor}
              value={email}
              className={`min-h-12 flex-1 rounded-2xl border bg-paper-raised px-4 font-ui text-ink ${isEmailInvalid ? "border-poppy" : "border-rule"}`}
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
            <TideButton
              label={signupLabels.signUp}
              pendingLabel={signupLabels.signingUp}
              isPending={step.isSending}
              isFullWidthOnPhones
              onPress={submit}
            />
          </View>
        </>
      )}
      {/* On the page from the start, so screen readers announce what appears
          in it: an error, or the request going through. */}
      <View accessibilityLiveRegion="polite">
        {step.isDone ? (
          <View ref={sentRef} tabIndex={-1} className="gap-2">
            <Text className="font-ui-semibold text-lg text-ink">
              Check your email.
            </Text>
            <Text className="leading-6 text-ink">
              We sent a link to {email.trim()}. Open it and press Confirm, and
              you're on the list. The link works for seven days.
            </Text>
          </View>
        ) : step.failure ? (
          <Text className="mt-3 text-poppy-deep">
            {signupErrorCopy("requestConfirmation", step.failure)}
          </Text>
        ) : null}
      </View>
      {step.isDone ? null : (
        <Text className="mt-6 text-center text-sm leading-5 text-ink-soft">
          We'll only email you about It. Unsubscribe anytime.
        </Text>
      )}
    </View>
  );
}
