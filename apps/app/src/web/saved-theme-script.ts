import { colorSchemes } from "../state/theme-store";
import { THEME_STORAGE_KEY } from "../theme/theme-storage-key";

// The page shell's inline script (html-shell.tsx), run before the first paint
// so a page load in a theme other than the device's doesn't paint the
// device's first. It does what applyColorScheme (apply-color-scheme.web.ts)
// does for a saved choice; the app applies the same choice again once it
// runs.
//
// It reads the theme store's saved value straight from localStorage, in the
// shape zustand's persist writes for that store's `partialize`:
// {"state":{"scheme":…},"version":0} (saved-theme-script.test.web.tsx runs it
// against the real store). This is the boundary check for that untrusted
// value: Zod can't run before the app loads, so only an exact match to one of
// `colorSchemes` is applied, and anything else, unreadable JSON included,
// leaves the page alone.
export const savedThemeScript = `try{var c=JSON.parse(localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})||"null");c=c&&c.state&&c.state.scheme;if(${JSON.stringify(colorSchemes)}.indexOf(c)!==-1){var r=document.documentElement;r.dataset.theme=c;r.style.colorScheme=c}}catch(e){}`;
