import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import type { SignupOutcome } from "../../landing/signup-client";
import { signupErrorCopy } from "../../landing/signup-error-copy";
import { signupLabels } from "../../landing/signup-labels";
import { ConfirmSignup } from "./confirm-signup";

// The token is a placeholder; any non-empty one shows the button. Stories
// pass a fake `confirmSignup` instead of calling the signup Worker.
const meta = {
  component: ConfirmSignup,
  parameters: { padded: false },
  args: {
    token: "signed.token",
    confirmSignup: fn(
      (): Promise<SignupOutcome> => Promise.resolve({ isOk: true }),
    ),
  },
} satisfies Meta<typeof ConfirmSignup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};

// Rendered at build time, before the page can read the link.
export const BeforeBrowser: Story = { args: { token: null } };

// A link cut off when it was copied.
export const LinkMissing: Story = { args: { token: "" } };

export const Confirmed: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText(signupLabels.confirm));
    await expect(await canvas.findByText("You're on the list.")).toBeVisible();
  },
};

export const ListUnavailable: Story = {
  args: {
    confirmSignup: fn(
      (): Promise<SignupOutcome> =>
        Promise.resolve({ isOk: false, error: "EMAIL_LIST_UNAVAILABLE" }),
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText(signupLabels.confirm));
    await expect(
      await canvas.findByText(
        signupErrorCopy("confirm", "EMAIL_LIST_UNAVAILABLE"),
      ),
    ).toBeVisible();
  },
};
