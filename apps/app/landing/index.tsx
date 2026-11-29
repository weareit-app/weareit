import { Link } from "expo-router";
import { View } from "react-native";
import { EmailSignup } from "../src/components/landing/email-signup";
import { LandingPage } from "../src/components/landing/landing-page";
import { Text } from "../src/components/text";
import { ABOUT_HREF } from "../src/landing/about-href";
import {
  isSignupAvailable,
  requestConfirmation,
} from "../src/landing/signup-client";
import { BrandMark } from "../src/watercolor/brand-mark";

// The pre-launch landing page: the living mark, the promise, a sentence on
// what It is, and a way to hear when It opens.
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
        {/* "We are building" echoes the name, We Are It (founder, 2026-11-29). */}
        <Text className="text-center font-body text-lg leading-7 text-ink-soft">
          We are building a tool to help you say what you care about and what
          you want the future to look like, and to find real ways to work
          together to make it happen.{" "}
          <Link
            href={ABOUT_HREF}
            className="font-body text-tide-deep underline"
          >
            Read more about It.
          </Link>
        </Text>
      </View>
      {isSignupAvailable() ? (
        <EmailSignup requestConfirmation={requestConfirmation} />
      ) : null}
    </LandingPage>
  );
}
