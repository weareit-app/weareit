import { useEffect } from "react";
import { useIsDark, useThemeStore } from "../state/theme-store";
import { applyColorScheme } from "./apply-color-scheme";

// The light or dark setup every root layout needs: loads the saved choice,
// applies it to the page, and says whether the app is showing dark.
export function useAppTheme() {
  const scheme = useThemeStore((state) => state.scheme);
  const isDark = useIsDark();
  useEffect(() => {
    void useThemeStore.persist.rehydrate();
  }, []);
  useEffect(() => applyColorScheme(scheme), [scheme]);
  return { isDark };
}
