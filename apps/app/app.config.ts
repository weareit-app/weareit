// Expo's app config. Importing another TypeScript file needs the `tsx/cjs`
// hook (docs.expo.dev "Using TypeScript", "app.config.js", checked
// 2026-10-25). `./load-env-files` loads `apps/app/.env` for tools that read
// this config without the Expo CLI; importing `./src/env` then parses the
// public variables, so every Expo command, `expo export` included, fails on a
// bad value.
import "tsx/cjs";
import type { ExpoConfig } from "expo/config";
import "./load-env-files";
import { appEnv } from "./src/env";

const config: ExpoConfig = {
  name: "We Are It",
  slug: "weareit",
  scheme: "weareit",
  version: "0.1.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "automatic",
  web: {
    output: "static",
  },
  plugins: [
    [
      "expo-router",
      {
        // The pre-launch landing site builds from its own routes folder, so
        // its export holds no other page, in its HTML or its JavaScript.
        root: appEnv.site === "landing" ? "landing" : "app",
        // Expo Router's `/_sitemap` page lists every route; the landing site
        // has two.
        sitemap: appEnv.site !== "landing",
        asyncRoutes: {
          web: "production",
          default: false,
        },
      },
    ],
    "expo-sqlite",
    "expo-font",
    "expo-secure-store",
    "expo-status-bar",
  ],
  experiments: {
    // Typed routes describe one routes folder in one generated file
    // (`.expo/types`). The landing build leaves it alone, so starting it never
    // swaps in the landing site's routes and breaks the app's typecheck. Its
    // scripts set EXPO_NO_TYPESCRIPT_SETUP, or Expo would drop the typed-routes
    // includes from tsconfig.json when it sees them off.
    typedRoutes: appEnv.site !== "landing",
  },
  ios: {
    bundleIdentifier: "app.weareit",
    appleTeamId: "N9PZ6BA6J6",
  },
};

export default config;
