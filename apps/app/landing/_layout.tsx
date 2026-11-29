import "../global.css";
import "../src/theme/focus-ring";
import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { appFonts } from "../src/theme/fonts";
import { useAppTheme } from "../src/theme/use-app-theme";
import { ThemedStack } from "../src/navigation/themed-stack";
import { LandingCorner } from "../src/components/landing/landing-corner";

// The pre-launch landing site (EXPO_PUBLIC_SITE=landing): only the pages in
// this folder exist. Nothing here stores answers, opens the API, or measures
// visits.
export default function LandingLayout() {
  const [fontsLoaded, fontError] = useFonts(appFonts);
  const { isDark } = useAppTheme();

  if (!fontsLoaded && !fontError) return null;

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      {/* First in the page, so keyboard users reach About and the theme
          switch before the page's own controls; drawn above the screen. */}
      <LandingCorner />
      <ThemedStack />
    </>
  );
}
