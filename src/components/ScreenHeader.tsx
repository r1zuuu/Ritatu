import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/colors";
import { typography } from "../theme/typography";

// The header of a tab screen: small eyebrow, title, optional line under it and
// optional controls on the right.
export const ScreenHeader = ({
  eyebrow,
  title,
  subtitle,
  right,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) => (
  <View style={s.header}>
    <View style={s.text}>
      <Text style={s.eyebrow}>{eyebrow}</Text>
      <Text style={s.title}>{title}</Text>
      {subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}
    </View>
    {right}
  </View>
);

const s = StyleSheet.create({
  header: { alignItems: "flex-end", flexDirection: "row", justifyContent: "space-between", paddingBottom: 18 },
  text: { flex: 1, gap: 4 },
  eyebrow: { ...typography.stat, color: colors.accent },
  title: { ...typography.title, color: colors.text },
  subtitle: { ...typography.caption, color: colors.mutedMid },
});
