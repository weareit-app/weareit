import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { fn } from "storybook/test";
import { signupLabels } from "../../landing/signup-labels";
import { TideButton } from "./tide-button";

const meta = {
  component: TideButton,
  args: {
    label: signupLabels.signUp,
    pendingLabel: signupLabels.signingUp,
    onPress: fn(),
  },
} satisfies Meta<typeof TideButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Pending: Story = { args: { isPending: true } };

// Before anything is typed into the field it belongs to.
export const Disabled: Story = { args: { isDisabled: true } };
