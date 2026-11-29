import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { HomeLink } from "./home-link";

const meta = {
  component: HomeLink,
} satisfies Meta<typeof HomeLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
