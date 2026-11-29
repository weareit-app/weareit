import { Link, usePathname } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ABOUT_HREF } from "../../landing/about-href";
import { Text } from "../text";
import { ThemeSwitch } from "../theme-switch";

// The landing site's top-right corner: a link between its two pages and the
// theme switch. The full app's menu would link to pages this site leaves out.
export function LandingCorner() {
  return <LandingCornerControls isOnAbout={usePathname() === "/about"} />;
}

// The corner for a given page, so stories can show both.
export function LandingCornerControls({ isOnAbout }: { isOnAbout: boolean }) {
  const insets = useSafeAreaInsets();
  const [isHovered, setIsHovered] = useState(false);
  return (
    <View
      pointerEvents="box-none"
      className="absolute right-0 top-0 z-10 flex-row items-center gap-5 rounded-bl-2xl bg-paper py-2 pl-4"
      style={{ top: insets.top, paddingRight: insets.right + 16 }}
    >
      {/* In the headline's display font, with no underline; tide on hover,
          like the page's other actions. */}
      <Link href={isOnAbout ? "/" : ABOUT_HREF} asChild>
        <Pressable
          onHoverIn={() => setIsHovered(true)}
          onHoverOut={() => setIsHovered(false)}
          className="min-h-11 justify-center"
        >
          <Text
            className={`font-display text-lg ${isHovered ? "text-tide" : "text-ink"}`}
          >
            {isOnAbout ? "Home" : "About"}
          </Text>
        </Pressable>
      </Link>
      <ThemeSwitch />
    </View>
  );
}
