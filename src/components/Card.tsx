import { PropsWithChildren } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { colors } from "../theme/colors";
import { radius } from "../theme/layout";

type Variant = "flat" | "elevated" | "hero";

/**
 * Single source of card styling. Depth comes from a lighter surface and a
 * hairline, not from a shadow: on a dark background a shadow is invisible, and
 * Android draws it as a dark box while the card fades in. Padding stays with
 * the caller.
 */
export function Card({
  children,
  variant = "elevated",
  style,
}: PropsWithChildren<{ variant?: Variant; style?: StyleProp<ViewStyle> }>) {
  return <View style={[c.base, c[variant], style]}>{children}</View>;
}

const c = StyleSheet.create({
  base: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  flat: {},
  elevated: { backgroundColor: colors.elevated },
  hero: { backgroundColor: colors.elevated, borderColor: colors.borderMid, borderRadius: radius.xl },
});
