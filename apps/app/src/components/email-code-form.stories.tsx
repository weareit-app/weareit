import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { fn } from "storybook/test";
import { EmailCodeForm } from "./email-code-form";

const meta = {
  component: EmailCodeForm,
  args: {
    isCodeSent: false,
    email: "",
    onEmailChange: fn(),
    otp: "",
    onOtpChange: fn(),
    isPending: false,
    onRequestCode: fn(),
    onSubmitCode: fn(),
    submitLabel: "Sign in",
    pendingSubmitLabel: "Signing in…",
  },
} satisfies Meta<typeof EmailCodeForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EmailStep: Story = {};

export const SendingCode: Story = {
  args: { email: "person@example.com", isPending: true },
};

export const CodeStep: Story = {
  args: {
    isCodeSent: true,
    email: "person@example.com",
    otp: "1234",
    onChangeEmail: fn(),
  },
};

export const CodeStepWithoutChangingEmail: Story = {
  args: {
    isCodeSent: true,
    email: "person@example.com",
    submitLabel: "Verify and save",
    pendingSubmitLabel: "Saving…",
  },
};
