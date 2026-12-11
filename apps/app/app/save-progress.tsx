import { Link } from "expo-router";
import { useState } from "react";
import { Pressable } from "react-native";
import { Text } from "../src/components/text";
import { useShallow } from "zustand/react/shallow";
import { apiClient } from "../src/api-client";
import { usePublishedContent } from "../src/content/use-published-content";
import { Page } from "../src/components/page";
import { useEmailCode } from "../src/auth/use-email-code";
import { EmailCodeForm } from "../src/components/email-code-form";
import { useOnboardingStore } from "../src/state/onboarding-store";

export default function SaveProgressScreen() {
  const draft = useOnboardingStore(
    useShallow((state) => ({
      personalPainIds: state.personalPainIds,
      worldPainIds: state.worldPainIds,
      personalDreamIds: state.personalDreamIds,
      worldDreamIds: state.worldDreamIds,
      personalPaths: state.personalPaths,
      worldPaths: state.worldPaths,
      helpInterests: state.helpInterests,
      draftUpdatedAt: state.draftUpdatedAt,
    })),
  );
  const contentQuery = usePublishedContent();
  const code = useEmailCode();
  const [isSaved, setIsSaved] = useState(false);

  function requestCode() {
    void code.run(
      async () => {
        await code.sendCode();
        code.setNotice("Check your email for an eight-digit sign-in code.");
      },
      (error) =>
        error instanceof Error ? error.message : "Couldn't send a code.",
    );
  }

  function verifyAndSave() {
    void code.run(
      async () => {
        await code.signIn();
        if (!contentQuery.data)
          throw new Error(
            "The roadmap is unavailable. Your choices are still on this device.",
          );
        await apiClient.account.saveOnboarding({
          contentVersion: contentQuery.data.version,
          draft,
        });
        setIsSaved(true);
      },
      (error) =>
        error instanceof Error
          ? error.message
          : "Couldn't save your exploration. Your choices are still on this device.",
    );
  }

  if (isSaved) {
    return (
      <Page
        eyebrow="Your account is ready"
        title="Your exploration is saved."
        description={`Your choices are now saved to your account for ${code.email}. You can keep exploring and change them later.`}
      >
        <Link href="/ways-to-help" asChild>
          <Pressable className="min-h-12 self-start justify-center rounded-full bg-tide px-6">
            <Text className="font-ui-semibold text-on-tide">
              Continue exploring
            </Text>
          </Pressable>
        </Link>
      </Page>
    );
  }

  return (
    <Page
      eyebrow="Save your exploration"
      title={code.isCodeSent ? "Check your email." : "Keep what you found."}
      description={
        code.isCodeSent
          ? `We sent a sign-in code to ${code.email}. Enter it here to create your account and save your choices.`
          : "Your choices have stayed on this device. Enter your email only if you'd like to create an account and save them."
      }
    >
      <EmailCodeForm
        isCodeSent={code.isCodeSent}
        email={code.email}
        onEmailChange={code.setEmail}
        otp={code.otp}
        onOtpChange={code.setOtp}
        isPending={code.isPending}
        onRequestCode={requestCode}
        onSubmitCode={verifyAndSave}
        submitLabel="Verify and save"
        pendingSubmitLabel="Saving…"
      />
      {code.notice ? (
        <Text accessibilityRole="alert" className="leading-6 text-ink-soft">
          {code.notice}
        </Text>
      ) : null}
      <Text className="leading-6 text-ink-soft">
        Your answers are sent only after you verify the email code. You can keep
        exploring without an account.
      </Text>
      <Link href="/ways-to-help" asChild>
        <Pressable className="min-h-12 self-start justify-center rounded-full border border-tide px-6">
          <Text className="font-ui-semibold text-tide-deep">Not now</Text>
        </Pressable>
      </Link>
    </Page>
  );
}
