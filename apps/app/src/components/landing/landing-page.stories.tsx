import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { HomeLink } from "./home-link";
import { LandingPage } from "./landing-page";

const meta = {
  component: LandingPage,
  parameters: { padded: false },
  args: { className: "max-w-xl justify-center", children: <HomeLink /> },
} satisfies Meta<typeof LandingPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
