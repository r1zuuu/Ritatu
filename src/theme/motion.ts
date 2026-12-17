import { Easing, FadeInDown } from "react-native-reanimated";

// One place for every animation number. Durations follow the Material 3 steps;
// NN/g: touch feedback about 100 ms, most UI motion 100-500 ms, entering a
// little slower than leaving.
export const duration = {
  press: 100,
  fast: 150,
  exit: 220,
  enter: 300,
  // Bars, rings and chart lines filling up to their value.
  fill: 500,
} as const;

// Material 3 curves: standard for moves on screen, enter for things arriving,
// exit for things leaving.
export const easing = {
  standard: Easing.bezier(0.2, 0, 0, 1),
  enter: Easing.bezier(0.05, 0.7, 0.1, 1),
  exit: Easing.bezier(0.3, 0, 0.8, 0.15),
};

// Critically damped: settles fast and never bounces (sheet, tab pill).
export const spring = { damping: 30, stiffness: 200, mass: 1 } as const;

// A content block arriving on a screen. `index` staggers the first few blocks
// by 40 ms; later ones arrive together so a long screen does not crawl in.
// No custom curve here: entering animations with a bezier easing stalled half
// faded in the web build, the default curve runs everywhere.
export const enter = (index = 0) => FadeInDown.duration(duration.enter).delay(Math.min(index, 4) * 40);
