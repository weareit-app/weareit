import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";

// A landing site page: paper background, scrolling, and a centered column.
// `className` adds the page's own width, spacing, and alignment.
export function LandingPage({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <ScrollView
      className="flex-1 bg-paper"
      contentContainerStyle={{ flexGrow: 1 }}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View className={`mx-auto w-full flex-1 px-5 py-20 ${className}`}>
        {children}
      </View>
    </ScrollView>
  );
}
