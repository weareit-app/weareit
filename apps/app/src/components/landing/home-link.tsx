import { Link } from "expo-router";
import { Pressable } from "react-native";
import { Text } from "../text";

// "Go to the home page", for landing pages that end somewhere other than
// home: a confirmation result, or an address that doesn't exist.
export function HomeLink() {
  return (
    <Link href="/" asChild>
      <Pressable className="min-h-11 justify-center self-start">
        <Text className="font-ui-semibold text-base text-ink underline">
          Go to the home page
        </Text>
      </Pressable>
    </Link>
  );
}
