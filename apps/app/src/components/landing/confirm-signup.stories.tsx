import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { ConfirmSignup } from "./confirm-signup";

// Stories don't call the signup Worker, so only the states before pressing
// the button. The token is a placeholder; any non-empty one shows the button.
const meta = {
  component: ConfirmSignup,
  parameters: { padded: false },
} satisfies Meta<typeof ConfirmSignup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = { args: { token: "signed.token" } };

// A link cut off when it was copied.
export const LinkMissing: Story = { args: { token: "" } };
