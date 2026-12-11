// The query string of the page the web app is showing: on the sign-in page, the
// signed authorization request an app sent the person with.
export function pageSearch(): string {
  return typeof window === "undefined" ? "" : window.location.search;
}
