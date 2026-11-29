import { ScrollView, View } from "react-native";
import { Text } from "../src/components/text";
import { EmailSignup } from "../src/components/landing/email-signup";
import { isSignupAvailable } from "../src/landing/signup-client";
import { BrandMark } from "../src/watercolor/brand-mark";

// The pre-launch landing page: the living mark, the promise, and a way to
// hear when It opens.
export default function LandingScreen() {
  return (
    <ScrollView
      className="flex-1 bg-paper"
      contentContainerStyle={{ flexGrow: 1 }}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View className="mx-auto w-full max-w-xl flex-1 items-center justify-center gap-20 px-5 py-20">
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
        {isSignupAvailable() ? <EmailSignup /> : null}
      </View>
    </ScrollView>
  );
}
