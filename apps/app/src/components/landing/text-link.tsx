import { type Href, Link } from "expo-router";
import type { ReactNode } from "react";
import { Pressable } from "react-native";
import { Text } from "../text";

// An underlined link with a 44-point target, for the landing site's few
// links outside running text.
export function TextLink({
  href,
  children,
}: {
  href: Href;
  children: ReactNode;
}) {
  return (
    <Link href={href} asChild>
      <Pressable className="min-h-11 justify-center self-start">
        <Text className="font-ui-semibold text-base text-ink underline">
          {children}
        </Text>
      </Pressable>
    </Link>
  );
}
