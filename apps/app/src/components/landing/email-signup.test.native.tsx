import { fireEvent, render, screen } from "@testing-library/react-native";
import type { SignupOutcome } from "../../landing/signup-client";
import { signupErrorCopy } from "../../landing/signup-error-copy";
import { signupLabels } from "../../landing/signup-labels";
import { EmailSignup } from "./email-signup";

function answering(outcome: SignupOutcome) {
  return jest.fn(() => Promise.resolve(outcome));
}

async function signUp(
  address: string,
  requestConfirmation: ReturnType<typeof answering>,
) {
  await render(<EmailSignup requestConfirmation={requestConfirmation} />);
  await fireEvent.changeText(screen.getByLabelText("Email address"), address);
  await fireEvent.press(screen.getByText(signupLabels.signUp));
}

describe("EmailSignup", () => {
  it("catches an incomplete address without sending it", async () => {
    const requestConfirmation = answering({ isOk: true });
    await signUp("maya@", requestConfirmation);

    expect(
      await screen.findByText(
        signupErrorCopy("requestConfirmation", "EMAIL_INVALID"),
      ),
    ).toBeTruthy();
    expect(requestConfirmation).not.toHaveBeenCalled();
  });

  it("sends the address and asks the person to check their email", async () => {
    const requestConfirmation = answering({ isOk: true });
    await signUp("maya@example.com", requestConfirmation);

    expect(await screen.findByText("Check your email.")).toBeTruthy();
    expect(requestConfirmation).toHaveBeenCalledWith({
      email: "maya@example.com",
      website: "",
    });
  });

  it("says what didn't happen when a request fails", async () => {
    await signUp(
      "maya@example.com",
      answering({ isOk: false, error: "EMAIL_LIST_UNAVAILABLE" }),
    );

    expect(
      await screen.findByText(
        signupErrorCopy("requestConfirmation", "EMAIL_LIST_UNAVAILABLE"),
      ),
    ).toBeTruthy();
  });
});
