import { expect, type Page, test } from "@playwright/test";
import { servePublishedContent } from "./published-content";

// The pre-signup screens tell people their choices stay on this device. This
// test holds the app to that: it walks from the personal page to the signup
// gate, picking along the way, and fails if any request the page makes before
// signup carries a pick. Loading published content is allowed.
//
// The promise text is checked on each screen too. If a promise is removed on
// purpose, this test fails at that line: decide then whether the egress check
// below still applies, and change both together.

// Copy that makes the promise, as each screen shows it.
const promise = {
  painPages: "kept on this device",
  waysToHelp:
    "That's welcome too. These choices stay on this device until you choose to save them with an email code.",
  signupGate:
    "Your choices have stayed on this device. Enter your email only if you'd like to create an account and save them.",
};

// The IDs of everything the walk picks: pains, futures, ways, and a way to
// help. Each is long or unusual enough not to turn up in a request by chance.
const pickedIds = [
  "procrastination",
  "follow-through",
  "map-a-route-to-your-goal",
  "nothing-ever-changes",
  "momentum",
  "open-to-anything",
];

// The pain page's count line. Earlier pages stay mounted, hidden, after
// Continue, so only the one on screen counts.
function painPagePromise(page: Page) {
  return page
    .getByText(`1 selected · ${promise.painPages}`)
    .filter({ visible: true });
}

interface Egress {
  channel: string;
  text: string;
}

// Everything the page sends: each request's method, URL, headers, and body,
// and each frame sent on a WebSocket.
function recordEgress(page: Page) {
  const sent: Egress[] = [];
  const pending: Promise<void>[] = [];
  page.on("request", (request) => {
    pending.push(
      request.allHeaders().then((headers) => {
        sent.push({
          channel: `${request.method()} ${request.url()}`,
          text: [
            request.url(),
            JSON.stringify(headers),
            request.postDataBuffer()?.toString("utf8") ?? "",
          ].join("\n"),
        });
      }),
    );
  });
  page.on("websocket", (socket) => {
    socket.on("framesent", ({ payload }) => {
      sent.push({
        channel: `WebSocket ${socket.url()}`,
        text: String(payload),
      });
    });
  });
  return async () => {
    await Promise.all(pending);
    return sent;
  };
}

test.beforeEach(async ({ page }) => {
  await servePublishedContent(page);
});

test("sends no pick before signup while the screens say choices stay on this device", async ({
  page,
}) => {
  const sentBeforeSignup = recordEgress(page);

  await page.goto("/");
  await page.getByRole("button", { name: /^Purpose/ }).click();
  await page.getByRole("checkbox", { name: /Procrastination/ }).click();
  await page.getByRole("checkbox", { name: "Follow-through" }).click();
  await page
    .getByRole("checkbox", { name: "Map a route to your goal" })
    .click();
  await expect(painPagePromise(page)).toBeVisible();
  await page.getByRole("link", { name: "Continue" }).click();

  await expect(
    page.getByRole("heading", { name: "What could be better for us?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /^Making change/ }).click();
  await page.getByRole("checkbox", { name: /Gridlock/ }).click();
  await page.getByRole("checkbox", { name: "Momentum" }).click();
  await expect(painPagePromise(page)).toBeVisible();
  await page.getByRole("link", { name: "Continue" }).click();

  await expect(
    page.getByRole("heading", { name: "Picture a life with more room in it." }),
  ).toBeVisible();
  await page.getByRole("link", { name: "See ways to help" }).click();

  await expect(
    page.getByRole("heading", { name: "There is room for you in this." }),
  ).toBeVisible();
  await page
    .getByRole("checkbox", { name: /Help wherever you are needed/ })
    .click();
  await expect(page.getByText(promise.waysToHelp)).toBeVisible();
  await page.getByRole("link", { name: "Save my exploration" }).click();

  await expect(page.getByText(promise.signupGate)).toBeVisible();

  // Let anything the last screen started go out before reading what was sent.
  await page.waitForLoadState("networkidle");
  const sent = await sentBeforeSignup();
  expect(sent.length, "the walk made no requests at all").toBeGreaterThan(0);
  const leaks = sent.flatMap(({ channel, text }) =>
    pickedIds
      .filter((id) => text.includes(id))
      .map((id) => `${channel} carries "${id}"`),
  );
  expect(leaks, "a pick left the device before signup").toEqual([]);
});
