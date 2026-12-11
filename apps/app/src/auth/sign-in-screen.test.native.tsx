import { fireEvent, render, screen } from "@testing-library/react-native";
import { firstPartyApps } from "@it/api-contract/first-party-apps";
import SignInScreen from "../../app/sign-in";
import { authClient } from "./auth-client";
import { pageSearch } from "./page-search";
import { placeholderAccountName } from "./placeholder-account-name";

jest.mock("expo-router", () => ({
  useRouter: () => ({ replace: jest.fn() }),
}));

// The page chrome draws the watercolor mark, which this test doesn't need.
jest.mock("../components/page", () => {
  const { Text, View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    Page: ({
      title,
      description,
      children,
    }: {
      title: string;
      description?: string;
      children: React.ReactNode;
    }) => (
      <View>
        <Text>{title}</Text>
        {description ? <Text>{description}</Text> : null}
        {children}
      </View>
    ),
  };
});

jest.mock("./page-search", () => ({ pageSearch: jest.fn() }));

jest.mock("./auth-client", () => ({
  authClient: {
    emailOtp: { sendVerificationOtp: jest.fn() },
    signIn: { emailOtp: jest.fn() },
  },
}));

const sendCode = jest.mocked(authClient.emailOtp.sendVerificationOtp);
const signIn = jest.mocked(authClient.signIn.emailOtp);
const proveHowLine = firstPartyApps["prove-how-desktop"].sharedLine;

// The query string the web page was opened with.
function openWith(search: string) {
  jest.mocked(pageSearch).mockReturnValue(search);
}

describe("SignInScreen", () => {
  beforeEach(() => {
    sendCode.mockReset();
    signIn.mockReset();
  });

  it("says what Prove.how will see when Prove.how sent the person", async () => {
    openWith("?client_id=prove-how-desktop&sig=signed");
    await render(<SignInScreen />);
    expect(screen.getByText(proveHowLine)).toBeTruthy();
  });

  it("says nothing about other apps on a plain visit", async () => {
    openWith("");
    await render(<SignInScreen />);
    expect(screen.queryByText(proveHowLine)).toBeNull();
  });

  it("signs in with the emailed code and goes back to the app", async () => {
    openWith("?client_id=prove-how-desktop&sig=signed");
    sendCode.mockResolvedValue({
      data: { success: true },
      error: null,
    });
    signIn.mockResolvedValue({
      data: { redirect: true, url: "http://127.0.0.1:50000/callback?code=c" },
      error: null,
    });
    await render(<SignInScreen />);

    await fireEvent.changeText(
      screen.getByLabelText("Email address"),
      " Person@Example.com ",
    );
    await fireEvent.press(screen.getByText("Email me a code"));
    await fireEvent.changeText(
      await screen.findByLabelText("Email sign-in code"),
      "12345678",
    );
    await fireEvent.press(screen.getByText("Sign in"));

    expect(sendCode).toHaveBeenCalledWith({
      email: "person@example.com",
      type: "sign-in",
    });
    expect(signIn).toHaveBeenCalledWith({
      email: "person@example.com",
      otp: "12345678",
      name: placeholderAccountName,
    });
    expect(
      await screen.findByText("Taking you back to Prove.how."),
    ).toBeTruthy();
  });

  it("asks for the code again when it doesn't work", async () => {
    openWith("?client_id=prove-how-desktop&sig=signed");
    sendCode.mockResolvedValue({
      data: { success: true },
      error: null,
    });
    signIn.mockResolvedValue({
      data: null,
      error: { status: 400, message: "Invalid OTP" },
    });
    await render(<SignInScreen />);

    await fireEvent.changeText(
      screen.getByLabelText("Email address"),
      "person@example.com",
    );
    await fireEvent.press(screen.getByText("Email me a code"));
    await fireEvent.changeText(
      await screen.findByLabelText("Email sign-in code"),
      "00000000",
    );
    await fireEvent.press(screen.getByText("Sign in"));

    expect(
      await screen.findByText(
        "That code didn't work. Check it, or send another code.",
      ),
    ).toBeTruthy();
    expect(screen.queryByText("Invalid OTP")).toBeNull();
  });

  it("lets the person change the email after a code is sent", async () => {
    openWith("?client_id=prove-how-desktop&sig=signed");
    sendCode.mockResolvedValue({ data: { success: true }, error: null });
    await render(<SignInScreen />);

    await fireEvent.changeText(
      screen.getByLabelText("Email address"),
      "person@example.com",
    );
    await fireEvent.press(screen.getByText("Email me a code"));
    await fireEvent.press(await screen.findByText("Use a different email"));

    expect(screen.getByLabelText("Email address")).toBeTruthy();
    expect(screen.queryByLabelText("Email sign-in code")).toBeNull();
  });
});
