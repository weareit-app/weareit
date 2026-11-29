import { useSyncExternalStore } from "react";

// The token in a confirmation link, `/confirm#t=<token>`: after `#`, so the
// static host never receives it. `null` until the page runs in the browser,
// since it is rendered at build time with no link to read; `""` when the link
// has no token.
export function useLinkToken() {
  return useSyncExternalStore(subscribeToHash, readLinkToken, () => null);
}

function readLinkToken() {
  return new URLSearchParams(window.location.hash.slice(1)).get("t") ?? "";
}

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}
