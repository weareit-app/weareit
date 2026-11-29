import { Link, useLocalSearchParams } from "expo-router";
import { useState, useSyncExternalStore } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Text } from "../src/components/text";
import {
  postToSignup,
  SIGNUP_OFFLINE,
  SIGNUP_UNAVAILABLE,
} from "../src/landing/signup-api";
import { BrandMark } from "../src/watercolor/brand-mark";

type Status = "ready" | "sending" | "done" | "invalid";

// Where the confirmation email's link opens. Confirming takes a press, not
// just opening the link: mail scanners open links in incoming email, and
// would otherwise confirm addresses nobody chose to confirm.
export default function ConfirmScreen() {
  const { t } = useLocalSearchParams<{ t?: string }>();
  const token = typeof t === "string" ? t : "";
  const [status, setStatus] = useState<Status>("ready");
  const [error, setError] = useState<string | null>(null);
  // The page is rendered at build time without the link's `?t=`, so the parts
  // that depend on it wait for the browser.
  const inBrowser = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  const confirm = async () => {
    setError(null);
    setStatus("sending");
    try {
      const response = await postToSignup("confirm", { token });
      if (response.ok) {
        setStatus("done");
        return;
      }
      if (response.status === 400) {
        setStatus("invalid");
        return;
      }
      setError(SIGNUP_UNAVAILABLE);
    } catch {
      setError(SIGNUP_OFFLINE);
    }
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
        {!inBrowser ? (
          <Heading>Confirm your email</Heading>
        ) : status === "done" ? (
          <View className="gap-3" accessibilityLiveRegion="polite">
            <Heading>You're on the list.</Heading>
            <Body>
              We'll email you when there's something to try. Every email has a
              link to unsubscribe.
            </Body>
            <HomeLink />
          </View>
        ) : status === "invalid" || !token ? (
          <View className="gap-3" accessibilityLiveRegion="polite">
            <Heading>That link didn't work.</Heading>
            <Body>
              It may have expired (links work for seven days) or been cut off
              when it was copied. Sign up again on the home page and we'll send
              a new one.
            </Body>
            <HomeLink />
          </View>
        ) : (
          <View className="gap-5">
            <Heading>Confirm your email</Heading>
            <Body>Press the button to get emails from We Are It.</Body>
            <Pressable
              accessibilityRole="button"
              disabled={status === "sending"}
              onPress={() => void confirm()}
              className="min-h-12 justify-center self-start rounded-full bg-tide px-6 disabled:opacity-60"
            >
              <Text className="font-ui-semibold text-on-tide">
                {status === "sending" ? "Confirming…" : "Confirm my email"}
              </Text>
            </Pressable>
            {error ? (
              <Text accessibilityLiveRegion="polite" className="text-ink">
                {error}
              </Text>
            ) : null}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

// Being in the browser never changes once the page is running.
function subscribeToNothing() {
  return () => {};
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

function HomeLink() {
  return (
    <Link href="/" asChild>
      <Pressable className="min-h-11 justify-center self-start">
        <Text className="font-ui-semibold text-base text-ink underline">
          Go to the home page
        </Text>
      </Pressable>
    </Link>
  );
}
