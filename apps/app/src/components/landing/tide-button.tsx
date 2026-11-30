import { Pressable } from "react-native";
import { Text } from "../text";

// The landing site's main action, in tide, with the email field's rounded
// corners: Sign up, Confirm my email. While
// `isPending`, it shows `pendingLabel` and can't be pressed again; otherwise
// it stays pressable, so keyboard users can always reach it. It spans the
// width below the `sm` breakpoint and hugs its label from there up.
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
      className="min-h-12 items-center justify-center self-stretch rounded-2xl bg-tide px-6 disabled:opacity-60 sm:self-start"
    >
      <Text className="font-ui-semibold text-on-tide">
        {isPending ? pendingLabel : label}
      </Text>
    </Pressable>
  );
}
