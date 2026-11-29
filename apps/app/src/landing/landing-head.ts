// The landing site's titles and descriptions for search results. The page
// shell (landing/+html.tsx) gives every page Home's; the landing build's last
// step (scripts/finish-landing-export.mts) swaps in About's. Expo Router's
// `Head` didn't reach the exported HTML from a route (tried 2026-11-29), so
// the head is set at export instead.
export const landingHead = {
  home: {
    title: "We Are It: It can be better.",
    description:
      "An app, still being built, for finding what could be better in your life and the world around you, and real ways to get there.",
  },
  about: {
    title: "About We Are It",
    description:
      "What We Are It is building, where things stand, and who's building it.",
  },
};
