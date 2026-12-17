import type { BottomTabBarProps } from "expo-router/js-tabs";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { colors } from "../theme/colors";
import { radius } from "../theme/layout";
import { spring } from "../theme/motion";
import { sh } from "../theme/sharedStyles";
import { fontFamilies, typography } from "../theme/typography";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";

// Keyed by route name inside app/(tabs); the order comes from its _layout.
const TABS: Record<string, { icon: IconName; label: string }> = {
  home: { icon: "utensils", label: "Dziennik" },
  weekly: { icon: "bar-chart", label: "Tydzień" },
  measurements: { icon: "weight", label: "Pomiary" },
  profile: { icon: "person", label: "Profil" },
};

const BAR_PAD_X = 8;
const BAR_PAD_TOP = 8;
const PILL_H = 50;
const PILL_INSET = 6;

export const BottomTabBar = ({ state, navigation, insets }: BottomTabBarProps) => {
  const [barWidth, setBarWidth] = useState(0);

  const bottomPad = Math.max(insets.bottom, 8);
  const tabWidth = barWidth > 0 ? (barWidth - BAR_PAD_X * 2) / state.routes.length : 0;

  // One pill that slides between tabs. It always has a background and a fixed
  // radius: a pill that only got a background when active (with radius 999)
  // rendered square on Android when the view was created mid-switch.
  const pillX = useSharedValue(0);
  const placed = useRef(false);
  useEffect(() => {
    if (tabWidth === 0) return;
    const x = state.index * tabWidth;
    pillX.value = placed.current ? withSpring(x, spring) : x;
    placed.current = true;
  }, [pillX, state.index, tabWidth]);
  const pillStyle = useAnimatedStyle(() => ({ transform: [{ translateX: pillX.value }] }));

  return (
    <View
      style={[s.bar, { paddingBottom: bottomPad }]}
      onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
    >
      {tabWidth > 0 ? (
        <Animated.View style={[s.pill, { width: tabWidth - PILL_INSET * 2 }, pillStyle]} />
      ) : null}
      {state.routes.map((route, index) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const focused = state.index === index;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: focused }}
            style={({ pressed }) => [s.tab, pressed && sh.pressed]}
            onPress={() => {
              const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
            }}
          >
            <Icon name={tab.icon} size={22} color={focused ? colors.accent : colors.mutedMid} />
            <Text style={[s.tabLabel, focused && s.tabLabelActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const s = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: 1,
    flexDirection: "row",
    paddingHorizontal: BAR_PAD_X,
    paddingTop: BAR_PAD_TOP,
  },
  pill: {
    backgroundColor: colors.accentA,
    borderRadius: PILL_H / 2,
    height: PILL_H,
    left: BAR_PAD_X + PILL_INSET,
    pointerEvents: "none",
    position: "absolute",
    top: BAR_PAD_TOP,
  },
  tab: {
    alignItems: "center",
    flex: 1,
    gap: 3,
    height: PILL_H,
    justifyContent: "center",
  },
  tabLabel: {
    ...typography.micro,
    color: colors.mutedMid,
  },
  tabLabelActive: { color: colors.accent, fontFamily: fontFamilies.semibold },
});
