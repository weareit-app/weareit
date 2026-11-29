import { fireEvent, render, screen } from "@testing-library/react-native";
import { signupErrorCopy } from "../../landing/signup-error-copy";
import { EmailSignup } from "./email-signup";

jest.mock("../../env", () => ({
  appEnv: { signupUrl: "https://signup.weareit.app/" },
}));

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

async function signUp(address: string) {
  await render(<EmailSignup />);
  await fireEvent.changeText(screen.getByLabelText("Email address"), address);
  await fireEvent.press(screen.getByRole("button"));
}

afterEach(() => jest.restoreAllMocks());

describe("EmailSignup", () => {
  it("catches an incomplete address without sending it", async () => {
    const fetch = respond(200, { ok: true });
    await signUp("maya@");

    expect(
      await screen.findByText(signupErrorCopy("request", "EMAIL_INVALID")),
    ).toBeTruthy();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("sends the address and asks the person to check their email", async () => {
    const fetch = respond(200, { ok: true });
    await signUp("maya@example.com");

    expect(await screen.findByText("Check your email.")).toBeTruthy();
    const [url, init] = fetch.mock.calls[0] ?? [];
    expect(String(url)).toBe("https://signup.weareit.app/");
    expect(JSON.parse(typeof init?.body === "string" ? init.body : "")).toEqual(
      {
        email: "maya@example.com",
        website: "",
      },
    );
  });

  it("says no email was sent when the list is unavailable", async () => {
    respond(502, { error: "EMAIL_LIST_UNAVAILABLE" });
    await signUp("maya@example.com");

    expect(
      await screen.findByText(
        signupErrorCopy("request", "EMAIL_LIST_UNAVAILABLE"),
      ),
    ).toBeTruthy();
  });

  it("says no email was sent when the Worker can't be reached", async () => {
    globalThis.fetch = jest.fn(() => Promise.reject(new TypeError("offline")));
    await signUp("maya@example.com");

    expect(
      await screen.findByText(signupErrorCopy("request", "OFFLINE")),
    ).toBeTruthy();
  });
});
