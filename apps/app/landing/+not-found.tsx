import { View } from "react-native";
import { HomeLink } from "../src/components/landing/home-link";
import { Text } from "../src/components/text";

// Any path the landing site doesn't have, including every full-app page.
export default function NotFoundScreen() {
  return (
    <View className="flex-1 items-center justify-center gap-6 bg-paper px-5">
      <Text
        accessibilityRole="header"
        aria-level={1}
        className="text-center font-display text-4xl text-ink"
      >
        There's nothing here yet.
      </Text>
      <HomeLink />
    </View>
  );
}
