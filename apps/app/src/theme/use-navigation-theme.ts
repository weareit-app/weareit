import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { useIsDark } from "../state/theme-store";
import { useTokenColor } from "./use-token-color";

// React Navigation paints its theme's background behind every screen, which
// shows while a screen's code loads. Its default theme's is a light gray,
// "rgb(242, 242, 242)" (expo-router 58.0.24's bundled
// build/react-navigation/native/theming/DefaultTheme.js, checked 2026-11-29),
// so opening About in dark mode flashed light. This gives it the app's paper
// and ink in both themes.
export function useNavigationTheme(): Theme {
  const isDark = useIsDark();
  const paper = useTokenColor("--color-paper", "#FFFDF7");
  const ink = useTokenColor("--color-ink", "#1F2021");
  const base = isDark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    dark: isDark,
    colors: { ...base.colors, background: paper, card: paper, text: ink },
  };
}
