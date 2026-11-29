import "../global.css";
import "../src/theme/focus-ring";
import { useFonts } from "expo-font";
import { Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { appFonts } from "../src/theme/fonts";
import { useIsDark, useThemeStore } from "../src/state/theme-store";
import { applyColorScheme } from "../src/theme/apply-color-scheme";
import { useNavigationTheme } from "../src/theme/use-navigation-theme";
import { LandingCorner } from "../src/components/landing/landing-corner";

// The pre-launch landing site (EXPO_PUBLIC_SITE=landing): only the pages in
// this folder exist. Nothing here stores answers, opens the API, or measures
// visits.
export default function LandingLayout() {
  const [fontsLoaded, fontError] = useFonts(appFonts);
  const scheme = useThemeStore((state) => state.scheme);
  const isDark = useIsDark();
  const navigationTheme = useNavigationTheme();
  useEffect(() => {
    void useThemeStore.persist.rehydrate();
  }, []);
  useEffect(() => applyColorScheme(scheme), [scheme]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      {/* First in the page, so keyboard users reach About and the theme
          switch before the page's own controls; drawn above the screen. */}
      <LandingCorner />
      <ThemeProvider value={navigationTheme}>
        <Stack screenOptions={{ headerShown: false, animation: "fade" }} />
      </ThemeProvider>
    </>
  );
}
