import { fireEvent, render, screen } from "@testing-library/react-native";
import type { RequestConfirmation } from "../../landing/signup-client";
import { answering } from "../../landing/signup-fakes";
import { signupErrorCopy } from "../../landing/signup-error-copy";
import { signupLabels } from "../../landing/signup-labels";
import { EmailSignup } from "./email-signup";

async function signUp(
  address: string,
  requestConfirmation: RequestConfirmation,
) {
  await render(<EmailSignup requestConfirmation={requestConfirmation} />);
  await fireEvent.changeText(screen.getByLabelText("Email address"), address);
  await fireEvent.press(screen.getByText(signupLabels.signUp));
}

describe("EmailSignup", () => {
  it("catches an incomplete address without sending it", async () => {
    const requestConfirmation = jest.fn(answering({ isOk: true }));
    await signUp("maya@", requestConfirmation);

    expect(
      await screen.findByText(
        signupErrorCopy("requestConfirmation", "EMAIL_INVALID"),
      ),
    ).toBeTruthy();
    expect(requestConfirmation).not.toHaveBeenCalled();
  });

  it("sends the address and asks the person to check their email", async () => {
    const requestConfirmation = jest.fn(answering({ isOk: true }));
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
      jest.fn(answering({ isOk: false, error: "EMAIL_LIST_UNAVAILABLE" })),
    );

    expect(
      await screen.findByText(
        signupErrorCopy("requestConfirmation", "EMAIL_LIST_UNAVAILABLE"),
      ),
    ).toBeTruthy();
  });

  it("sends once when submitted again while sending", async () => {
    let answer: (outcome: { isOk: true }) => void = () => {};
    const requestConfirmation = jest.fn(
      () => new Promise<{ isOk: true }>((resolve) => (answer = resolve)),
    );
    await render(<EmailSignup requestConfirmation={requestConfirmation} />);
    const field = screen.getByLabelText("Email address");
    await fireEvent.changeText(field, "maya@example.com");
    await fireEvent(field, "submitEditing");
    await fireEvent(field, "submitEditing");
    answer({ isOk: true });

    expect(await screen.findByText("Check your email.")).toBeTruthy();
    expect(requestConfirmation).toHaveBeenCalledTimes(1);
  });

  it("asks for an address when Sign up is pressed with none", async () => {
    const requestConfirmation = jest.fn(answering({ isOk: true }));
    await render(<EmailSignup requestConfirmation={requestConfirmation} />);
    await fireEvent.press(screen.getByText(signupLabels.signUp));

    expect(
      await screen.findByText(
        signupErrorCopy("requestConfirmation", "EMAIL_INVALID"),
      ),
    ).toBeTruthy();
    expect(requestConfirmation).not.toHaveBeenCalled();
  });

  it("marks the field invalid until the address is changed", async () => {
    await signUp("maya@", jest.fn(answering({ isOk: true })));
    const field = screen.getByLabelText("Email address");
    expect(field.props["aria-invalid"]).toBe(true);

    await fireEvent.changeText(field, "maya@example.com");
    expect(screen.getByLabelText("Email address").props["aria-invalid"]).toBe(
      false,
    );
    expect(
      screen.queryByText(
        signupErrorCopy("requestConfirmation", "EMAIL_INVALID"),
      ),
    ).toBeNull();
  });

  it("leaves the field alone when the failure isn't the address", async () => {
    await signUp(
      "maya@example.com",
      jest.fn(answering({ isOk: false, error: "EMAIL_LIST_UNAVAILABLE" })),
    );
    await screen.findByText(
      signupErrorCopy("requestConfirmation", "EMAIL_LIST_UNAVAILABLE"),
    );
    expect(screen.getByLabelText("Email address").props["aria-invalid"]).toBe(
      false,
    );
  });
});
