import type { ConfirmSignupRequest } from "@it/api-contract/signup";
import { View } from "react-native";
import type { SignupOutcome } from "../../landing/signup-client";
import { signupErrorCopy } from "../../landing/signup-error-copy";
import { signupLabels } from "../../landing/signup-labels";
import { useFocusWhen } from "../../landing/use-focus-when";
import { useSignupStep } from "../../landing/use-signup-step";
import { BrandMark } from "../../watercolor/brand-mark";
import { Text } from "../text";
import { HomeLink } from "./home-link";
import { LandingPage } from "./landing-page";
import { TideButton } from "./tide-button";

// The page the confirmation email's link opens (landing/confirm.tsx).
// Confirming takes a press, not just opening the link: mail scanners open
// links in incoming email, and would otherwise confirm addresses nobody chose
// to confirm. `token` is `null` before the page runs in the browser
// (useLinkToken); the route passes `confirmSignup` from the signup client, and
// stories and tests pass fakes.
export function ConfirmSignup({
  token,
  confirmSignup,
}: {
  token: string | null;
  confirmSignup: (body: ConfirmSignupRequest) => Promise<SignupOutcome>;
}) {
  const step = useSignupStep();
  const isLinkInvalid = token === "" || step.failure === "CONFIRM_LINK_INVALID";
  const hasResult = step.isDone || isLinkInvalid;
  const resultRef = useFocusWhen(hasResult);

  return (
    <LandingPage className="max-w-xl justify-center gap-8">
      <BrandMark maxWidth={76} maxHeight={54} />
      {hasResult ? null : (
        <View className="gap-5">
          <Heading>Confirm your email</Heading>
          {token === null ? null : (
            <>
              <Body>Press the button to get emails from We Are It.</Body>
              <TideButton
                label={signupLabels.confirm}
                pendingLabel={signupLabels.confirming}
                isPending={step.isSending}
                onPress={() => void step.submit(() => confirmSignup({ token }))}
              />
            </>
          )}
        </View>
      )}
      {/* On the page from the start, so screen readers announce the result
          or an error when it appears. */}
      <View accessibilityLiveRegion="polite">
        {step.isDone ? (
          <View ref={resultRef} tabIndex={-1} className="gap-3">
            <Heading>You're on the list.</Heading>
            <Body>
              We'll email you when there's something to try. Every email has a
              link to unsubscribe.
            </Body>
            <HomeLink />
          </View>
        ) : isLinkInvalid ? (
          <View ref={resultRef} tabIndex={-1} className="gap-3">
            <Heading>That link didn't work.</Heading>
            <Body>
              The link may have expired (links work for seven days) or been cut
              off when it was copied. Sign up again on the home page and we'll
              send a new one.
            </Body>
            <HomeLink />
          </View>
        ) : step.failure ? (
          <Text className="text-ink">
            {signupErrorCopy("confirm", step.failure)}
          </Text>
        ) : null}
      </View>
    </LandingPage>
  );
}

function Heading({ children }: { children: string }) {
  return (
    <Text
      accessibilityRole="header"
      aria-level={1}
      className="font-display text-4xl leading-tight text-ink"
    >
      {children}
    </Text>
  );
}

function Body({ children }: { children: string }) {
  return (
    <Text className="font-body text-lg leading-7 text-ink">{children}</Text>
  );
}
