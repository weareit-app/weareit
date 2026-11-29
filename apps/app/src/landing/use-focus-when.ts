import { useEffect, useRef } from "react";
import { Platform, type ViewInstance } from "react-native";

// Moves keyboard focus to a view when it appears, for content that replaces
// the control that had focus. The view needs `tabIndex={-1}`. Web only: the
// landing site is web-only.
export function useFocusWhen(isShown: boolean) {
  const ref = useRef<ViewInstance>(null);
  useEffect(() => {
    if (isShown && Platform.OS === "web") ref.current?.focus();
  }, [isShown]);
  return ref;
}
