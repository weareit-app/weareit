import { Link } from "expo-router";
import { Pressable, View } from "react-native";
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
      <Link href="/" asChild>
        <Pressable className="min-h-11 justify-center">
          <Text className="font-ui-semibold text-base text-ink underline">
            Go to the home page
          </Text>
        </Pressable>
      </Link>
    </View>
  );
}
