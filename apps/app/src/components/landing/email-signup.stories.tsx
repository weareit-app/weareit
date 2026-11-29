import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { expect, userEvent, within } from "storybook/test";
import { signupErrorCopy } from "../../landing/signup-error-copy";
import { EmailSignup } from "./email-signup";

// Stories don't call the signup Worker, so only the states before sending.
const meta = {
  component: EmailSignup,
} satisfies Meta<typeof EmailSignup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// An incomplete address is caught on the page, before anything is sent.
export const IncompleteAddress: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Email address"), "maya@");
    await userEvent.click(canvas.getByRole("button"));
    await expect(
      await canvas.findByText(signupErrorCopy("request", "EMAIL_INVALID")),
    ).toBeVisible();
  },
};
