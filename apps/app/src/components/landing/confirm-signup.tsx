import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { confirmSignup } from "../../landing/signup-client";
import { signupErrorCopy } from "../../landing/signup-error-copy";
import { BrandMark } from "../../watercolor/brand-mark";
import { Text } from "../text";
import { HomeLink } from "./home-link";

type Status = "ready" | "confirming" | "confirmed" | "linkInvalid";

// The page the confirmation email's link opens (landing/confirm.tsx).
// Confirming takes a press, not just opening the link: mail scanners open
// links in incoming email, and would otherwise confirm addresses nobody chose
// to confirm.
// `token` is `null` before the page runs in the browser (useLinkToken).
export function ConfirmSignup({ token }: { token: string | null }) {
  const [status, setStatus] = useState<Status>("ready");
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    if (!token) return;
    setError(null);
    setStatus("confirming");
    const outcome = await confirmSignup({ token });
    if (outcome.isOk) {
      setStatus("confirmed");
      return;
    }
    if (outcome.error === "CONFIRM_LINK_INVALID") {
      setStatus("linkInvalid");
      return;
    }
    setError(signupErrorCopy("confirm", outcome.error));
    setStatus("ready");
  };

  return (
    <ScrollView
      className="flex-1 bg-paper"
      contentContainerStyle={{ flexGrow: 1 }}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View className="mx-auto w-full max-w-xl flex-1 justify-center gap-8 px-5 py-20">
        <BrandMark maxWidth={76} maxHeight={54} />
        {token === null ? (
          <Heading>Confirm your email</Heading>
        ) : status === "confirmed" ? (
          <View className="gap-3" accessibilityLiveRegion="polite">
            <Heading>You're on the list.</Heading>
            <Body>
              We'll email you when there's something to try. Every email has a
              link to unsubscribe.
            </Body>
            <HomeLink />
          </View>
        ) : status === "linkInvalid" || token === "" ? (
          <View className="gap-3" accessibilityLiveRegion="polite">
            <Heading>That link didn't work.</Heading>
            <Body>
              The link may have expired (links work for seven days) or been cut
              off when it was copied. Sign up again on the home page and we'll
              send a new one.
            </Body>
            <HomeLink />
          </View>
        ) : (
          <View className="gap-5">
            <Heading>Confirm your email</Heading>
            <Body>Press the button to get emails from We Are It.</Body>
            <Pressable
              accessibilityRole="button"
              disabled={status === "confirming"}
              onPress={() => void confirm()}
              className="min-h-12 justify-center self-start rounded-full bg-tide px-6 disabled:opacity-60"
            >
              <Text className="font-ui-semibold text-on-tide">
                {status === "confirming" ? "Confirming…" : "Confirm my email"}
              </Text>
            </Pressable>
            {/* On the page before any error, so screen readers announce one. */}
            <View accessibilityLiveRegion="polite">
              {error ? <Text className="text-ink">{error}</Text> : null}
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function Heading({ children }: { children: string }) {
  return (
    <Text
      accessibilityRole="header"
      aria-level={1}
      className="font-display text-4xl leading-tight text-ink"
    >
      {children}
    </Text>
  );
}

function Body({ children }: { children: string }) {
  return (
    <Text className="font-body text-lg leading-7 text-ink">{children}</Text>
  );
}
