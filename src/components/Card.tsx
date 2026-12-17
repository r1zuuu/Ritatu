import { PropsWithChildren } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { colors } from "../theme/colors";
import { radius } from "../theme/layout";

type Variant = "flat" | "elevated" | "hero";

/**
 * Single source of card styling. Content cards are solid and borderless: a
 * lighter tone groups them, not an outline. Only `hero` is glass (translucent
 * with a light edge), one per screen. No shadows: Android draws them as a dark
 * box while the card fades in. Padding stays with the caller.
 */
export function Card({
  children,
  variant = "elevated",
  style,
}: PropsWithChildren<{ variant?: Variant; style?: StyleProp<ViewStyle> }>) {
  return <View style={[c.base, c[variant], style]}>{children}</View>;
}

const c = StyleSheet.create({
  base: { backgroundColor: colors.card, borderRadius: radius.lg },
  flat: {},
  elevated: { backgroundColor: colors.elevated },
  hero: {
    backgroundColor: colors.glass,
    borderColor: colors.glassBorder,
    borderRadius: radius.xl,
    borderTopColor: colors.glassEdge,
    borderWidth: 1,
  },
});
