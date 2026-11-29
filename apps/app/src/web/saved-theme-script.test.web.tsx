import { useThemeStore } from "../state/theme-store";
import { THEME_STORAGE_KEY } from "../theme/theme-storage-key";
import { savedThemeScript } from "./saved-theme-script";

// Runs the page shell's pre-paint script as the page does, as an inline
// <script>, against what the real theme store saved, so a change to how the
// store saves its choice fails here instead of quietly bringing back the
// flash.
function runScript() {
  const script = document.createElement("script");
  script.textContent = savedThemeScript;
  document.head.append(script);
  script.remove();
}

const root = document.documentElement;

beforeEach(() => {
  localStorage.clear();
  delete root.dataset.theme;
  root.style.colorScheme = "";
});

describe("savedThemeScript", () => {
  it.each(["light", "dark"] as const)(
    "applies a saved %s choice the way the app does",
    (scheme) => {
      useThemeStore.getState().setScheme(scheme);
      runScript();
      expect(root.dataset.theme).toBe(scheme);
      expect(root.style.colorScheme).toBe(scheme);
    },
  );

  it("leaves the page to the device's setting when nothing is saved", () => {
    runScript();
    expect(root.dataset.theme).toBeUndefined();
  });

  it("leaves the page alone when the choice is cleared", () => {
    useThemeStore.getState().setScheme(null);
    runScript();
    expect(root.dataset.theme).toBeUndefined();
  });

  it("ignores a saved value it doesn't recognize", () => {
    localStorage.setItem(
      THEME_STORAGE_KEY,
      JSON.stringify({ state: { scheme: "purple" }, version: 0 }),
    );
    runScript();
    expect(root.dataset.theme).toBeUndefined();
  });

  it("ignores a saved value that isn't JSON", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "{not json");
    runScript();
    expect(root.dataset.theme).toBeUndefined();
  });
});
