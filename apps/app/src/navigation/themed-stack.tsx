import { Stack, ThemeProvider } from "expo-router";
import { useNavigationTheme } from "../theme/use-navigation-theme";

// The screens of a root layout, in the app's colors (useNavigationTheme),
// fading between pages with no header.
export function ThemedStack() {
  return (
    <ThemeProvider value={useNavigationTheme()}>
      <Stack screenOptions={{ headerShown: false, animation: "fade" }} />
    </ThemeProvider>
  );
}
