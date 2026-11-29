import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { HOME_LINK_LABEL } from "./home-link";
import { TextLink } from "./text-link";

const meta = {
  component: TextLink,
  args: { href: "/", children: HOME_LINK_LABEL },
} satisfies Meta<typeof TextLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
