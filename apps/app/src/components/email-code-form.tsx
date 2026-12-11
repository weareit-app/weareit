import { Pressable, TextInput, View } from "react-native";
import { Text } from "./text";

// The two steps of signing in with an emailed code: the email address, then
// the eight-digit code. The page owns the state (src/auth/use-email-code.ts)
// and the words on the code step's main button.
export function EmailCodeForm({
  isCodeSent,
  email,
  onEmailChange,
  otp,
  onOtpChange,
  isPending,
  onRequestCode,
  onSubmitCode,
  submitLabel,
  pendingSubmitLabel,
  onChangeEmail,
}: {
  isCodeSent: boolean;
  email: string;
  onEmailChange: (email: string) => void;
  otp: string;
  onOtpChange: (otp: string) => void;
  isPending: boolean;
  onRequestCode: () => void;
  onSubmitCode: () => void;
  submitLabel: string;
  pendingSubmitLabel: string;
  /** Offers "Use a different email" on the code step when given. */
  onChangeEmail?: () => void;
}) {
  if (!isCodeSent)
    return (
      <View className="gap-4">
        <Text className="font-ui-semibold text-ink">Email address</Text>
        <TextInput
          accessibilityLabel="Email address"
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          keyboardType="email-address"
          onChangeText={onEmailChange}
          onSubmitEditing={onRequestCode}
          value={email}
          className="min-h-12 rounded-2xl border border-rule bg-paper-raised px-4 font-ui text-ink"
        />
        <Pressable
          accessibilityRole="button"
          disabled={isPending || !email.trim()}
          onPress={onRequestCode}
          className="min-h-12 self-start justify-center rounded-full bg-tide px-6"
        >
          <Text className="font-ui-semibold text-on-tide">
            {isPending ? "Sending code…" : "Email me a code"}
          </Text>
        </Pressable>
      </View>
    );

  return (
    <View className="gap-4">
      <Text className="font-ui-semibold text-ink">Eight-digit code</Text>
      <TextInput
        accessibilityLabel="Email sign-in code"
        autoComplete="one-time-code"
        keyboardType="number-pad"
        maxLength={8}
        onChangeText={onOtpChange}
        onSubmitEditing={onSubmitCode}
        value={otp}
        className="min-h-12 rounded-2xl border border-rule bg-paper-raised px-4 font-ui text-ink"
      />
      <Pressable
        accessibilityRole="button"
        disabled={isPending || otp.trim().length !== 8}
        onPress={onSubmitCode}
        className="min-h-12 self-start justify-center rounded-full bg-tide px-6"
      >
        <Text className="font-ui-semibold text-on-tide">
          {isPending ? pendingSubmitLabel : submitLabel}
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        disabled={isPending}
        onPress={onRequestCode}
        className="min-h-12 self-start justify-center rounded-full border border-tide px-6"
      >
        <Text className="font-ui-semibold text-tide-deep">
          Send another code
        </Text>
      </Pressable>
      {onChangeEmail ? (
        <Pressable
          accessibilityRole="button"
          disabled={isPending}
          onPress={onChangeEmail}
          className="min-h-12 self-start justify-center"
        >
          <Text className="font-ui-semibold text-tide-deep underline">
            Use a different email
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
