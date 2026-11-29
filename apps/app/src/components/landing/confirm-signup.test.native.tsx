import { fireEvent, render, screen } from "@testing-library/react-native";
import { signupErrorCopy } from "../../landing/signup-error-copy";
import { ConfirmSignup } from "./confirm-signup";

jest.mock("../../env", () => ({
  appEnv: { signupUrl: "https://signup.weareit.app/" },
}));
// The brand mark draws with Skia, which doesn't run under Jest.
jest.mock("../../watercolor/brand-mark", () => ({ BrandMark: () => null }));

// Each test installs a fake fetch answering with this status and body.
function respond(status: number, body: unknown) {
  const fetch = jest.fn((_url: URL, _init: RequestInit) =>
    Promise.resolve({
      ok: status >= 200 && status < 300,
      status,
      json: () => Promise.resolve(body),
    }),
  );
  globalThis.fetch = fetch as unknown as typeof globalThis.fetch;
  return fetch;
}

describe("ConfirmSignup", () => {
  it("says the link didn't work when it has no token", async () => {
    await render(<ConfirmSignup token="" />);
    expect(await screen.findByText("That link didn't work.")).toBeTruthy();
  });

  it("confirms nothing until the button is pressed", async () => {
    const fetch = respond(200, { ok: true });
    await render(<ConfirmSignup token="signed.token" />);

    expect(await screen.findByText("Confirm my email")).toBeTruthy();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("sends the token from the link and says they're on the list", async () => {
    const fetch = respond(200, { ok: true });
    await render(<ConfirmSignup token="signed.token" />);
    await fireEvent.press(screen.getByRole("button"));

    expect(await screen.findByText("You're on the list.")).toBeTruthy();
    const [url, init] = fetch.mock.calls[0] ?? [];
    expect(String(url)).toBe("https://signup.weareit.app/confirm");
    expect(JSON.parse(typeof init?.body === "string" ? init.body : "")).toEqual(
      { token: "signed.token" },
    );
  });

  it("says the link didn't work when the Worker refuses it", async () => {
    respond(400, { error: "CONFIRM_LINK_INVALID" });
    await render(<ConfirmSignup token="expired.token" />);
    await fireEvent.press(screen.getByRole("button"));

    expect(await screen.findByText("That link didn't work.")).toBeTruthy();
  });

  it("says they're not on the list yet when the list is unavailable", async () => {
    respond(502, { error: "EMAIL_LIST_UNAVAILABLE" });
    await render(<ConfirmSignup token="signed.token" />);
    await fireEvent.press(screen.getByRole("button"));

    expect(
      await screen.findByText(
        signupErrorCopy("confirm", "EMAIL_LIST_UNAVAILABLE"),
      ),
    ).toBeTruthy();
  });
});
