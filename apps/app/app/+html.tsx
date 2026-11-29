import type { PropsWithChildren } from "react";
import { HtmlShell } from "../src/web/html-shell";

// Until launch only the landing site (landing/) is public, so every
// full-app build, pull-request previews included, asks search engines to
// stay out.
export default function Root({ children }: PropsWithChildren) {
  return (
    <HtmlShell head={<meta name="robots" content="noindex, nofollow" />}>
      {children}
    </HtmlShell>
  );
}
