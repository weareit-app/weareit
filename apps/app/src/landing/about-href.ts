import type { Href } from "expo-router";

// Expo Router's typed routes come from whichever routes folder last ran
// `expo start`: `app/` has no `/about`, so the landing site's one link to it
// is typed by hand to keep typecheck passing in both modes.
export const ABOUT_HREF = "/about" as Href;
