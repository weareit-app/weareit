import type { ReactNode } from "react";
import { Linking, ScrollView, View } from "react-native";
import { Text } from "../src/components/text";
import { CONTACT_EMAIL } from "../src/navigation/site-links";
import { BrandMark } from "../src/watercolor/brand-mark";

const SOURCE_URL = "https://github.com/weareit-app/weareit";

// The landing site's About page. Draft copy from the README and the product
// intent in AGENTS.md; the founder rewrites and approves it, and writes the
// part about themself.
export default function AboutScreen() {
  return (
    <ScrollView
      className="flex-1 bg-paper"
      contentContainerStyle={{ flexGrow: 1 }}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View className="mx-auto w-full max-w-2xl gap-10 px-5 py-20 md:py-24">
        <View className="gap-6">
          <BrandMark maxWidth={76} maxHeight={54} />
          <Text
            accessibilityRole="header"
            aria-level={1}
            className="font-display text-4xl leading-tight text-ink md:text-5xl"
          >
            About It
          </Text>
        </View>

        <Section title="What we're building">
          <Paragraph>
            We Are It is an app for one question: what could be better, for you
            and for the world around you? You start by naming what's hard right
            now, in your own life and in the society you live in. Then you pick
            the futures you'd want instead, and the app shows real ways to get
            there: things you can do this week, groups you can join, resources
            that already exist, and changes people are working on together.
          </Paragraph>
          <Paragraph>
            What you tell the app stays on your device unless you choose to make
            an account. Support for the work is optional, and nothing in the app
            is behind a paywall.
          </Paragraph>
        </Section>

        <Section title="Where things stand">
          <Paragraph>
            Nothing is ready to try yet. If you'd like to hear when there is,
            leave your email on the home page. The code is open source, so you
            can follow along on{" "}
            <Text
              accessibilityRole="link"
              onPress={() => void Linking.openURL(SOURCE_URL)}
              className="font-body text-tide-deep underline"
            >
              GitHub
            </Text>
            .
          </Paragraph>
        </Section>

        <Section title="Who's building it">
          {/* Founder: replace this paragraph with a few sentences about you. */}
          <Paragraph>[A few sentences about the founder go here.]</Paragraph>
          <Paragraph>
            You can write to me at{" "}
            <Text
              accessibilityRole="link"
              onPress={() => void Linking.openURL(`mailto:${CONTACT_EMAIL}`)}
              className="font-body text-tide-deep underline"
            >
              {CONTACT_EMAIL}
            </Text>
            .
          </Paragraph>
        </Section>
      </View>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-4">
      <Text
        accessibilityRole="header"
        aria-level={2}
        className="font-heading text-2xl leading-8 text-ink"
      >
        {title}
      </Text>
      {children}
    </View>
  );
}

function Paragraph({ children }: { children: ReactNode }) {
  return (
    <Text className="font-body text-lg leading-7 text-ink">{children}</Text>
  );
}
