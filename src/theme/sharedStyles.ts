import { StyleSheet } from "react-native";
import { colors } from "./colors";

// The only pressed and disabled looks in the app.
export const sh = StyleSheet.create({
  // Buttons, chips, icons, tiles.
  pressed: { opacity: 0.86, transform: [{ scale: 0.97 }] },
  // Full-width rows: tint instead of scale, which looks jumpy on wide targets.
  rowPressed: { backgroundColor: colors.cardHov },
  disabled: { opacity: 0.45 },
});
