import { Pressable, StyleSheet } from "react-native";
import { colors } from "../theme/colors";
import { radius } from "../theme/layout";
import { sh } from "../theme/sharedStyles";
import { Icon, type IconName } from "./Icon";

type IconButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  tone?: "default" | "accent";
  disabled?: boolean;
};

export const IconButton = ({ icon, label, onPress, tone = "default", disabled = false }: IconButtonProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    onPress={disabled ? undefined : onPress}
    hitSlop={8}
    style={({ pressed }) => [
      styles.button,
      tone === "accent" && styles.accent,
      disabled && sh.disabled,
      !disabled && pressed && sh.pressed,
    ]}
  >
    <Icon
      name={icon}
      size={20}
      color={disabled ? colors.muted : tone === "accent" ? colors.accent : colors.mutedMid}
    />
  </Pressable>
);

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    borderRadius: radius.sm,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  accent: {
    backgroundColor: colors.accentA,
  },
});
