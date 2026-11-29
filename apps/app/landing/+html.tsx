import type { PropsWithChildren } from "react";
import { landingHead } from "../src/landing/landing-head";
import { HtmlShell } from "../src/web/html-shell";

// The landing site's page shell, with Home's title and description; the
// landing build sets About's and keeps search engines off the rest
// (scripts/finish-landing-export.mts).
export default function Root({ children }: PropsWithChildren) {
  return (
    <HtmlShell
      head={
        <>
          <title>{landingHead.home.title}</title>
          <meta name="description" content={landingHead.home.description} />
        </>
      }
    >
      {children}
    </HtmlShell>
  );
}
