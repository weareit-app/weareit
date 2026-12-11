import type { Page } from "@playwright/test";
import { buildTier1ContentGraph } from "@it/content/tier-1-graph";

// Answers every API call with the tier-1 published content, so the onboarding
// pages render without an API server.
export async function servePublishedContent(page: Page) {
  const content = buildTier1ContentGraph();
  await page.route("**/rpc/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        json: {
          version: 1,
          content,
          checksum: "0".repeat(64),
          publishedAt: "2026-10-14T12:00:00.000Z",
        },
      }),
    }),
  );
}
