import {
  ScrollViewStyleReset,
  useServerDocumentContext,
} from "expo-router/html";
import type { PropsWithChildren, ReactNode } from "react";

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
