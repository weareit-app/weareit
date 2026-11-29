import { View } from "react-native";
import { EmailSignup } from "../src/components/landing/email-signup";
import { LandingPage } from "../src/components/landing/landing-page";
import { Text } from "../src/components/text";
import {
  isSignupAvailable,
  requestConfirmation,
} from "../src/landing/signup-client";
import { BrandMark } from "../src/watercolor/brand-mark";

// The pre-launch landing page: the living mark, the promise, and a way to
// hear when It opens.
export default function LandingScreen() {
  return (
    <LandingPage className="max-w-xl items-center justify-center gap-20">
      <View className="items-center gap-12">
        <BrandMark living maxWidth={200} maxHeight={142} />
        <Text
          accessibilityRole="header"
          aria-level={1}
          className="text-center font-display text-[46px] leading-[50px] tracking-tight text-ink md:text-[62px] md:leading-[66px]"
        >
          It can be better.
        </Text>
      </View>
      {isSignupAvailable() ? (
        <EmailSignup requestConfirmation={requestConfirmation} />
      ) : null}
    </LandingPage>
  );
}
