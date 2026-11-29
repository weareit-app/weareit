import {
  ScrollViewStyleReset,
  useServerDocumentContext,
} from "expo-router/html";
import type { PropsWithChildren, ReactNode } from "react";
import { THEME_STORAGE_KEY } from "../theme/theme-storage-key";

// Runs before the first paint: applies the viewer's saved light or dark
// choice (see apply-color-scheme.web.ts), so a page load in a theme other than
// the device's doesn't paint the device's first. The app applies the same
// choice again once it runs.
const applySavedTheme = `try{var c=JSON.parse(localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})||"null");c=c&&c.state&&c.state.scheme;if(c==="light"||c==="dark"){var r=document.documentElement;r.dataset.theme=c;r.style.colorScheme=c}}catch(e){}`;

// The page behind the app paints paper too, not the browser's white, for any
// moment before a screen does.
const paperBehindApp = "html,body{background-color:var(--color-paper)}";

// The web page shell around every static page, rendered only at export, for
// a routes folder's `+html.tsx`. It matches Expo Router's default shell,
// including the head and body nodes that carry the CSS, fonts, and scripts
// (`useServerDocumentContext`, expo-router 58's `build/html.d.ts`, checked
// 2026-11-29), plus the `head` tags a routes folder adds.
export function HtmlShell({
  head,
  children,
}: PropsWithChildren<{ head: ReactNode }>) {
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } =
    useServerDocumentContext();
  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml lint/style/useNamingConvention: a fixed script written above, with only the storage key's constant in it; React names the `__html` key. */}
        <script dangerouslySetInnerHTML={{ __html: applySavedTheme }} />
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml lint/style/useNamingConvention: a fixed style rule written above; React names the `__html` key. */}
        <style dangerouslySetInnerHTML={{ __html: paperBehindApp }} />
        {head}
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
