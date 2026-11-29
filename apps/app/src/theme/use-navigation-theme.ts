import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { useIsDark } from "../state/theme-store";
import { useTokenColor } from "./use-token-color";

// React Navigation paints a background behind every screen, which shows while
// a screen's code loads; its own default is a light gray, rgb(242, 242, 242),
// so opening About in dark mode flashed light (seen 2026-11-29 on the landing
// site). This gives it the app's paper and ink in both themes.
export function useNavigationTheme(): Theme {
  const isDark = useIsDark();
  const paper = useTokenColor("--color-paper", isDark ? "#13120F" : "#FFFDF7");
  const ink = useTokenColor("--color-ink", isDark ? "#EEEEEE" : "#1F2021");
  const base = isDark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    dark: isDark,
    colors: { ...base.colors, background: paper, card: paper, text: ink },
  };
}
