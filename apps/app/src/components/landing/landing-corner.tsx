import { Link, usePathname } from "expo-router";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ABOUT_HREF } from "../../landing/about-href";
import { Text } from "../text";
import { ThemeSwitch } from "../theme-switch";

// The landing site's top-right corner: a link between its two pages and the
// theme switch. The full app's menu would link to pages this site leaves out.
export function LandingCorner() {
  const insets = useSafeAreaInsets();
  const isOnAbout = usePathname() === "/about";
  return (
    <View
      pointerEvents="box-none"
      className="absolute right-0 top-0 flex-row items-center gap-5 rounded-bl-2xl bg-paper py-2 pl-4"
      style={{ top: insets.top, paddingRight: insets.right + 16 }}
    >
      <Link href={isOnAbout ? "/" : ABOUT_HREF} asChild>
        <Pressable className="min-h-11 justify-center">
          <Text className="font-ui-semibold text-base text-ink underline">
            {isOnAbout ? "Home" : "About"}
          </Text>
        </Pressable>
      </Link>
      <ThemeSwitch />
    </View>
  );
}
