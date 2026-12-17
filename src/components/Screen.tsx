import { PropsWithChildren } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";
import { colors } from "../theme/colors";

type ScreenProps = PropsWithChildren<{
  scroll?: boolean;
  padded?: boolean;
  noBottomInset?: boolean;
}>;

// Two soft colour glows behind every screen. Glass surfaces are see-through
// without blur, so they only read as glass with colour behind them.
export const Glows = () => (
  <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
    <Defs>
      <RadialGradient id="glowWarm" cx="8%" cy="0%" r="55%">
        <Stop offset="0" stopColor={colors.accent} stopOpacity={0.28} />
        <Stop offset="1" stopColor={colors.accent} stopOpacity={0} />
      </RadialGradient>
      <RadialGradient id="glowCool" cx="105%" cy="48%" r="50%">
        <Stop offset="0" stopColor={colors.protein} stopOpacity={0.16} />
        <Stop offset="1" stopColor={colors.protein} stopOpacity={0} />
      </RadialGradient>
    </Defs>
    <Rect width="100%" height="100%" fill="url(#glowWarm)" />
    <Rect width="100%" height="100%" fill="url(#glowCool)" />
  </Svg>
);

export const Screen = ({ children, scroll = false, padded = true, noBottomInset = false }: ScreenProps) => {
  // A plain View padded from the insets hook: the native SafeAreaView measures
  // asynchronously and the first frame lacked the top inset.
  const insets = useSafeAreaInsets();
  const content = <View style={[styles.content, padded && styles.padded]}>{children}</View>;

  return (
    <View
      style={[
        styles.safe,
        {
          paddingTop: insets.top,
          paddingLeft: insets.left,
          paddingRight: insets.right,
          paddingBottom: noBottomInset ? 0 : insets.bottom,
        },
      ]}
    >
      <Glows />
      {scroll ? (
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {content}
        </ScrollView>
      ) : content}
    </View>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
  padded: {
    padding: 20,
  },
});
