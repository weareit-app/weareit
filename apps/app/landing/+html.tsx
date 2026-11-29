import type { PropsWithChildren } from "react";
import { HtmlShell } from "../src/web/html-shell";

// The landing site's pages are public: a title and a description for search
// results.
export default function Root({ children }: PropsWithChildren) {
  return (
    <HtmlShell
      head={
        <>
          <title>We Are It: It can be better.</title>
          <meta
            name="description"
            content="An app, still being built, for finding what could be better in your life and the world around you, and real ways to get there."
          />
        </>
      }
    >
      {children}
    </HtmlShell>
  );
}
