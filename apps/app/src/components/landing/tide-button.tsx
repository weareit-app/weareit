import { Pressable } from "react-native";
import { Text } from "../text";

// The landing site's main action, in tide: Sign up, Confirm my email. While
// `isPending`, it shows `pendingLabel` and can't be pressed again; otherwise
// it stays pressable, so keyboard users can always reach it.
export function TideButton({
  label,
  pendingLabel,
  isPending = false,
  onPress,
}: {
  label: string;
  pendingLabel: string;
  isPending?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={isPending}
      onPress={onPress}
      className="min-h-12 justify-center self-start rounded-full bg-tide px-6 disabled:opacity-60"
    >
      <Text className="font-ui-semibold text-on-tide">
        {isPending ? pendingLabel : label}
      </Text>
    </Pressable>
  );
}
