import { PropsWithChildren } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../theme/colors";

type ScreenProps = PropsWithChildren<{
  scroll?: boolean;
  padded?: boolean;
  noBottomInset?: boolean;
}>;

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
