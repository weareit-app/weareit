import { TextLink } from "./text-link";

export const HOME_LINK_LABEL = "Go to the home page";

// The way home from a landing page that ends somewhere else: a confirmation
// result, or an address that doesn't exist.
export function HomeLink() {
  return <TextLink href="/">{HOME_LINK_LABEL}</TextLink>;
}
