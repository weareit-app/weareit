import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import type { SignupOutcome } from "../../landing/signup-client";
import { signupErrorCopy } from "../../landing/signup-error-copy";
import { signupLabels } from "../../landing/signup-labels";
import { EmailSignup } from "./email-signup";

// Stories pass a fake `requestConfirmation` instead of calling the signup
// Worker. The address is placeholder data, not UI copy.
const meta = {
  component: EmailSignup,
  args: {
    requestConfirmation: fn(
      (): Promise<SignupOutcome> => Promise.resolve({ isOk: true }),
    ),
  },
} satisfies Meta<typeof EmailSignup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// An incomplete address is caught on the page, before anything is sent.
export const IncompleteAddress: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Email address"), "maya@");
    await userEvent.click(canvas.getByText(signupLabels.signUp));
    await expect(
      await canvas.findByText(
        signupErrorCopy("requestConfirmation", "EMAIL_INVALID"),
      ),
    ).toBeVisible();
  },
};

export const Sent: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      canvas.getByLabelText("Email address"),
      "maya@example.com",
    );
    await userEvent.click(canvas.getByText(signupLabels.signUp));
    await expect(await canvas.findByText("Check your email.")).toBeVisible();
  },
};
