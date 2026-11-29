import type { ReactNode } from "react";
import { Linking, ScrollView, View } from "react-native";
import { Text } from "../src/components/text";
import { BrandMark } from "../src/watercolor/brand-mark";

const SOURCE_URL = "https://github.com/weareit-app/weareit";

// The landing site's About page, in the founder's words (2026-11-29).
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
            We Are It is an app built around one question: what could be better,
            for you and for the world around you?
          </Paragraph>
          <Paragraph>
            You start by naming what's hard right now, both in your own life and
            in the society you live in. Then you pick the futures you'd want
            instead. For each one, the app shows real ways to get there:
          </Paragraph>
          <View accessibilityRole="list" className="gap-2 pl-2">
            <Bullet>things you can do this week,</Bullet>
            <Bullet>groups you can join,</Bullet>
            <Bullet>
              services that already exist for people in your situation, and
            </Bullet>
            <Bullet>changes people are working on together.</Bullet>
          </View>
          <Paragraph>
            Each idea says plainly whether it's real today or something we'd
            still have to build.
          </Paragraph>
          <Paragraph>
            There will never be ads, data will never be sold, and we
            fundamentally believe that no tool a human should need should be
            behind a paywall. If something costs money to run, the goal is to
            provide that service at cost.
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
            , see what's being built, and see what's still only a plan.
          </Paragraph>
        </Section>

        <Section title="Who's building it">
          <Paragraph>
            I'm Josh Smith. For now, the "we" in We Are It is just me, and
            hopefully you, too.
          </Paragraph>
          <Paragraph>
            My work on this idea goes back to at least 2009. I was in graduate
            school for philosophy of science and mathematics at the time, and
            wanted to build an app that would help me with my own ADHD by
            connecting up my big dreams in life to the things I needed to do
            today.
          </Paragraph>
          <Paragraph>
            That led to a career in software engineering with an overarching
            interest in how to use software for social good. I have worked in
            everything from political organizing to building an open source
            platform for collaborating on open source software itself.
          </Paragraph>
          <Paragraph>
            But I keep circling back to my roots and a few unanswered questions.
            How do we make sense of the world together? How do we decide what
            matters? And how do we do something about it?
          </Paragraph>
          <Paragraph>
            If I ask you what you wish were better in your life, you can
            probably point me to some pretty specific things. Your community?
            Your country? The world? You can probably point out plenty of things
            you wish you could change there, too.
          </Paragraph>
          <Paragraph>
            But if I ask you: what can we do about it? That's a lot harder to
            answer. And if you and I tried to figure out all the things we have
            to do to make even just one thing better, there's no recipe we can
            just read to start cooking together.
          </Paragraph>
          <Paragraph>
            It's not that we don't care. It's just hard to figure out where to
            start, what to do next, what you need from someone else, and where
            to even find them.
          </Paragraph>
          <Paragraph>
            We can do a lot better at how we work together. This is my attempt
            to help us do better.
          </Paragraph>
          <Paragraph>
            We Are It is a Public Benefit LLC. There are no investors and there
            never will be. There's nobody to answer to but the people who use
            it, and everyone we need to consider when building it. I'm building
            it carefully and in the open, so you can give feedback and
            contribute yourself.
          </Paragraph>
          <Paragraph>
            If you have an idea or just want to say hi, you can email me at josh
            @ this domain.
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

function Bullet({ children }: { children: ReactNode }) {
  return (
    <View role="listitem" className="flex-row gap-3">
      <Text aria-hidden className="font-body text-lg leading-7 text-ink">
        •
      </Text>
      <Text className="flex-1 font-body text-lg leading-7 text-ink">
        {children}
      </Text>
    </View>
  );
}
