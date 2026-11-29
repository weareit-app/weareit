import type { Href } from "expo-router";

// Expo Router's typed routes describe `app/`, which has no `/about`
// (app.config.ts turns them off for the landing build), so the landing
// site's one link to it is typed by hand.
export const ABOUT_HREF = "/about" as Href;
