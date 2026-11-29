import { fireEvent, render, screen } from "@testing-library/react-native";
import { answering } from "../../landing/signup-fakes";
import { signupErrorCopy } from "../../landing/signup-error-copy";
import { signupLabels } from "../../landing/signup-labels";
import { ConfirmSignup } from "./confirm-signup";

// The brand mark draws with Skia, which doesn't run under Jest.
jest.mock("../../watercolor/brand-mark", () => ({ BrandMark: () => null }));

describe("ConfirmSignup", () => {
  it("says the link didn't work when it has no token", async () => {
    await render(
      <ConfirmSignup
        token=""
        confirmSignup={jest.fn(answering({ isOk: true }))}
      />,
    );
    expect(await screen.findByText("That link didn't work.")).toBeTruthy();
  });

  it("shows no button before the page can read the link", async () => {
    await render(
      <ConfirmSignup
        token={null}
        confirmSignup={jest.fn(answering({ isOk: true }))}
      />,
    );
    expect(screen.queryByText(signupLabels.confirm)).toBeNull();
  });

  it("confirms nothing until the button is pressed", async () => {
    const confirmSignup = jest.fn(answering({ isOk: true }));
    await render(
      <ConfirmSignup token="signed.token" confirmSignup={confirmSignup} />,
    );

    expect(await screen.findByText(signupLabels.confirm)).toBeTruthy();
    expect(confirmSignup).not.toHaveBeenCalled();
  });

  it("sends the token and says they're on the list", async () => {
    const confirmSignup = jest.fn(answering({ isOk: true }));
    await render(
      <ConfirmSignup token="signed.token" confirmSignup={confirmSignup} />,
    );
    await fireEvent.press(screen.getByText(signupLabels.confirm));

    expect(await screen.findByText("You're on the list.")).toBeTruthy();
    expect(confirmSignup).toHaveBeenCalledWith({ token: "signed.token" });
  });

  it("says the link didn't work when the Worker refuses it", async () => {
    await render(
      <ConfirmSignup
        token="expired.token"
        confirmSignup={jest.fn(
          answering({
            isOk: false,
            error: "CONFIRM_LINK_INVALID",
          }),
        )}
      />,
    );
    await fireEvent.press(screen.getByText(signupLabels.confirm));

    expect(await screen.findByText("That link didn't work.")).toBeTruthy();
  });

  it("says they're not on the list yet when the list is unavailable", async () => {
    await render(
      <ConfirmSignup
        token="signed.token"
        confirmSignup={jest.fn(
          answering({
            isOk: false,
            error: "EMAIL_LIST_UNAVAILABLE",
          }),
        )}
      />,
    );
    await fireEvent.press(screen.getByText(signupLabels.confirm));

    expect(
      await screen.findByText(
        signupErrorCopy("confirm", "EMAIL_LIST_UNAVAILABLE"),
      ),
    ).toBeTruthy();
  });
});
