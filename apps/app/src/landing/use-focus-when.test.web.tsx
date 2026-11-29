import { act } from "react";
import { createRoot } from "react-dom/client";
import { Pressable, Text, View } from "react-native";
import { useFocusWhen } from "./use-focus-when";

// A button that, once pressed, is replaced by a message: what the signup form
// and confirm page do. Rendered with React DOM, since focus moves on web only.
function ReplacesButton({ isShown }: { isShown: boolean }) {
  const ref = useFocusWhen(isShown);
  return isShown ? (
    <View ref={ref} tabIndex={-1}>
      <Text>Check your email.</Text>
    </View>
  ) : (
    <Pressable accessibilityRole="button">
      <Text>Sign up</Text>
    </Pressable>
  );
}

// React's act() needs this flag outside React Testing Library.
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe("useFocusWhen", () => {
  it("moves focus to the view that replaces the focused control", () => {
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);

    act(() => {
      root.render(<ReplacesButton isShown={false} />);
    });
    act(() => {
      container.querySelector<HTMLElement>('[role="button"]')?.focus();
    });
    act(() => {
      root.render(<ReplacesButton isShown />);
    });

    const message = container.querySelector('[tabindex="-1"]');
    expect(message?.textContent).toBe("Check your email.");
    expect(document.activeElement).toBe(message);
    act(() => {
      root.unmount();
    });
    container.remove();
  });
});
