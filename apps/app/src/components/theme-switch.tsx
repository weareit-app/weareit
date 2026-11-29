import { Moon, Sun } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { useIsDark, useThemeStore } from "../state/theme-store";
import { useTokenColor } from "../theme/use-token-color";

// Tide and stone are spot inks, the same in light and dark.
const TRACK = { true: "#087E9F", false: "#88898A" };

// Light or dark for this device, between a sun and a moon; starts from the
// device setting. The icons are decorative; the switch is named "Dark mode".
// The whole row is the control, so its target is at least 44 points tall. The
// track and thumb inside are drawn, not a second switch, so touch, keyboard,
// and screen readers meet one control.
export function ThemeSwitch() {
  const setScheme = useThemeStore((state) => state.setScheme);
  const isDark = useIsDark();
  const on = useTokenColor("--color-ink", "#1F2021");
  const off = useTokenColor("--color-ink-faint", "#727374");
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel="Dark mode"
      aria-checked={isDark}
      onPress={() => setScheme(isDark ? "light" : "dark")}
      className="min-h-11 flex-row items-center gap-2"
    >
      <Sun aria-hidden size={18} strokeWidth={2.2} color={isDark ? off : on} />
      <View
        aria-hidden
        className={`h-5 w-10 justify-center rounded-full px-0.5 ${isDark ? "items-end" : "items-start"}`}
        style={{ backgroundColor: isDark ? TRACK.true : TRACK.false }}
      >
        <View className="size-4 rounded-full bg-white" />
      </View>
      <Moon aria-hidden size={18} strokeWidth={2.2} color={isDark ? on : off} />
    </Pressable>
  );
}
