import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { LandingCorner, LandingCornerControls } from "./landing-corner";

// Pinned to the top-right corner of a screen-sized frame, as on the landing
// site. Storybook's router stub reports the home page, so the default reads
// "About".
const meta = {
  component: LandingCorner,
  parameters: { padded: false },
  decorators: [
    (Story) => (
      <SafeAreaProvider>
        <View className="h-40 w-full bg-paper-sunk">
          <Story />
        </View>
      </SafeAreaProvider>
    ),
  ],
} satisfies Meta<typeof LandingCorner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// On the About page, the link goes home.
export const OnAbout: Story = {
  render: () => <LandingCornerControls isOnAbout />,
};
