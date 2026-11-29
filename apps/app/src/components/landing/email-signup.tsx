import {
  emailAddressSchema,
  type RequestConfirmationInput,
} from "@it/api-contract/signup";
import { useState } from "react";
import { TextInput, View } from "react-native";
import type { SignupOutcome } from "../../landing/signup-client";
import { signupErrorCopy } from "../../landing/signup-error-copy";
import { signupLabels } from "../../landing/signup-labels";
import { useFocusWhen } from "../../landing/use-focus-when";
import { useSignupStep } from "../../landing/use-signup-step";
import { Text } from "../text";
import { TideButton } from "./tide-button";

// "Get an email when It opens": asks for a confirmation email (double opt-in;
// its link opens landing/confirm.tsx). The landing page passes
// `requestConfirmation` from the signup client; stories and tests pass fakes.
export function EmailSignup({
  requestConfirmation,
}: {
  requestConfirmation: (
    body: RequestConfirmationInput,
  ) => Promise<SignupOutcome>;
}) {
  const [email, setEmail] = useState("");
  // A field people never see or reach; bots that fill every field fill it.
  const [website, setWebsite] = useState("");
  const step = useSignupStep();
  const sentRef = useFocusWhen(step.isDone);

  const submit = () => {
    if (!emailAddressSchema.safeParse(email).success) {
      step.fail("EMAIL_INVALID");
      return;
    }
    void step.submit(() => requestConfirmation({ email, website }));
  };

  return (
    <View className="w-full gap-3">
      {step.isDone ? null : (
        <>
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
              isDisabled={!email.trim()}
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
          <Text className="text-ink">
            {signupErrorCopy("requestConfirmation", step.failure)}
          </Text>
        ) : null}
      </View>
      {step.isDone ? null : (
        <Text className="text-sm leading-5 text-ink-soft">
          We'll only email you about It. Unsubscribe anytime.
        </Text>
      )}
    </View>
  );
}
