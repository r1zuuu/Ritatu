import { memo, useMemo, useRef, useState } from "react";
import { PanResponder, Pressable, StyleSheet, Text, View } from "react-native";
import { LineChart } from "react-native-gifted-charts";
import { formatDecimal } from "../../core/numberFormat";
import { weightTrend } from "../../core/weightTrend";
import type { WeightEntry } from "../../data/types";
import { colors } from "../../theme/colors";
import { duration } from "../../theme/motion";
import { typography } from "../../theme/typography";

const HEIGHT = 170;
const Y_LABEL_W = 34;
// A target this far outside the data would squash the line; it is then only
// mentioned in the legend.
const TARGET_REACH_KG = 3;

const MONTHS_SHORT = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
const shortDate = (iso: string) => {
  const d = new Date(`${iso}T00:00`);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
};

type Point = { value: number; kg: number; date: string };

const INITIAL_SPACING = 10;
// The library draws points 10 px below the top of its svg (see "+ 10" in
// react-native-gifted-charts LineChart activatePointers).
const TOP_PAD = 10;
const DOT = 12;

// Weigh-ins as a soft area line plus the smoothed trend and a dashed target
// line. Tap or drag on the plot to read a day in the row above it; with no
// touch yet the row shows the latest weigh-in.
const WeightChartBase = ({ data, target, width }: { data: WeightEntry[]; target: number | null; width: number }) => {
  const [chartWidth] = useState(() => Math.max(160, width - Y_LABEL_W - 8));
  const [selected, setSelected] = useState<number | null>(null);

  const g = useMemo(() => {
    const trend = weightTrend(data);
    const kgs = [...data.map((d) => d.weightKg), ...trend];
    const dataMin = Math.min(...kgs);
    const dataMax = Math.max(...kgs);
    const showTarget = target !== null && target >= dataMin - TARGET_REACH_KG && target <= dataMax + TARGET_REACH_KG;
    const lo = Math.floor(Math.min(dataMin, showTarget ? target! : dataMin) - 0.5);
    const hi = Math.ceil(Math.max(dataMax, showTarget ? target! : dataMax) + 0.5);
    // Whole-kg steps sized to the range, so labels never repeat after rounding
    // and the line uses the height instead of floating under empty sections.
    const range = hi - lo;
    const step = range <= 6 ? 1 : range <= 12 ? 2 : 5;
    const sections = Math.max(2, Math.ceil(range / step));
    // Same formula as the library's adjustToWidth spacing (gifted-charts-core LineChart).
    const spacing = (chartWidth - INITIAL_SPACING) / Math.max(data.length - 1, 1);
    return { trend, dataMin, showTarget, lo, step, sections, span: step * sections, spacing };
  }, [data, target, chartWidth]);
  const { trend, dataMin, showTarget, lo, step, sections, span, spacing } = g;

  // The chart gives each x label one point's width and truncates it, so the
  // first, middle and last dates go in a row of their own below.
  const dateLabels = useMemo(
    () => [...new Set([data[0], data[Math.floor((data.length - 1) / 2)], data[data.length - 1]].map((d) => shortDate(d.date)))],
    [data],
  );

  const chart = useMemo(() => {
    const points: Point[] = data.map((d) => ({ value: d.weightKg, kg: d.weightKg, date: d.date }));
    const trendPoints: Point[] = data.map((d, i) => ({ value: trend[i], kg: trend[i], date: d.date }));
    return (
      <LineChart
        data={points}
        data2={trendPoints}
        width={chartWidth}
        height={HEIGHT}
        adjustToWidth
        disableScroll
        initialSpacing={INITIAL_SPACING}
        endSpacing={10}
        curved
        areaChart
        color={colors.accent}
        thickness={2.5}
        startFillColor={colors.accent}
        endFillColor={colors.accent}
        startOpacity={0.28}
        endOpacity={0.02}
        dataPointsColor={colors.accent}
        dataPointsRadius={3}
        color2={colors.text}
        thickness2={1.5}
        strokeDashArray2={[5, 4]}
        hideDataPoints2
        startFillColor2="transparent"
        endFillColor2="transparent"
        startOpacity2={0}
        endOpacity2={0}
        yAxisOffset={lo}
        maxValue={span}
        noOfSections={sections}
        stepValue={step}
        formatYLabel={(label) => formatDecimal(Number(label), 0)}
        yAxisLabelWidth={Y_LABEL_W}
        yAxisTextStyle={styles.axisText}
        xAxisLabelsHeight={0}
        yAxisColor="transparent"
        xAxisColor={colors.border}
        rulesColor={colors.border}
        rulesType="solid"
        showReferenceLine1={showTarget}
        referenceLine1Position={target ?? 0}
        referenceLine1Config={{ color: colors.green, dashWidth: 5, dashGap: 5, thickness: 1.5 }}
        isAnimated
        animationDuration={duration.fill}
      />
    );
  }, [data, trend, chartWidth, lo, span, sections, step, showTarget, target]);

  // Own touch layer instead of the library's pointer, in two parts. A tap is a
  // Pressable, which leaves the page free to scroll. A drag is claimed only once
  // it is clearly horizontal; PanResponder then blocks the native ScrollView, so
  // scrubbing with a slightly diagonal finger does not scroll the page away.
  const touch = useRef({ spacing, n: data.length });
  touch.current = { spacing, n: data.length };
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_e, st) => Math.abs(st.dx) > 6 && Math.abs(st.dx) > Math.abs(st.dy),
      onPanResponderMove: (e) => select(e.nativeEvent.locationX),
      onPanResponderTerminationRequest: () => false,
    }),
  ).current;
  function select(x: number | undefined) {
    if (x === undefined || !Number.isFinite(x)) return;
    const { spacing: sp, n } = touch.current;
    const i = Math.min(n - 1, Math.max(0, Math.round((x - INITIAL_SPACING) / sp)));
    setSelected((prev) => (prev === i ? prev : i));
  }

  const idx = Math.min(selected ?? data.length - 1, data.length - 1);
  const shown = data[idx];
  const markX = Y_LABEL_W + INITIAL_SPACING + idx * spacing;
  const markY = TOP_PAD + HEIGHT * (1 - (shown.weightKg - lo) / span);

  return (
    <View>
      <View style={styles.readout}>
        <Text style={styles.readoutDate}>{shortDate(shown.date)}</Text>
        <Text style={styles.readoutKg}>{formatDecimal(shown.weightKg, 1)} kg</Text>
        <Text style={styles.readoutTrend}>trend {formatDecimal(trend[idx], 1)}</Text>
      </View>
      <View>
        {chart}
        <View pointerEvents="none" style={[styles.strip, { left: markX - 0.5 }]} />
        <View pointerEvents="none" style={[styles.dot, { left: markX - DOT / 2, top: markY - DOT / 2 }]} />
        <View style={[styles.touch, { width: chartWidth }]} {...pan.panHandlers}>
          <Pressable
            accessibilityLabel="Wykres wagi"
            style={StyleSheet.absoluteFill}
            // The web build reports the position as offsetX.
            onPress={(e) => select(e.nativeEvent.locationX ?? (e.nativeEvent as { offsetX?: number }).offsetX)}
          />
        </View>
      </View>
      <View style={styles.dates}>
        {dateLabels.map((label, i) => (
          <Text key={i} style={styles.axisText}>{label}</Text>
        ))}
      </View>
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.swatch, { backgroundColor: colors.accent }]} />
          <Text style={styles.legendText}>pomiary</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.swatch, styles.swatchDashed]} />
          <Text style={styles.legendText}>trend</Text>
        </View>
        {target !== null ? (
          <View style={styles.legendItem}>
            <View style={[styles.swatch, { backgroundColor: colors.green }]} />
            <Text style={styles.legendText}>
              cel {formatDecimal(target, 1)} kg{showTarget ? "" : target < dataMin ? " (niżej)" : " (wyżej)"}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
};

export const WeightChart = memo(WeightChartBase);

const styles = StyleSheet.create({
  axisText: { ...typography.micro, color: colors.mutedMid },
  dates: { flexDirection: "row", justifyContent: "space-between", marginTop: 4, paddingLeft: Y_LABEL_W + 4 },
  readout: { alignItems: "baseline", flexDirection: "row", gap: 8, marginBottom: 6, minHeight: 24 },
  readoutDate: { ...typography.micro, color: colors.mutedMid },
  readoutKg: { ...typography.bodyStrong, color: colors.text, fontVariant: ["tabular-nums"] },
  readoutTrend: { ...typography.micro, color: colors.mutedMid },
  strip: { backgroundColor: colors.borderMid, height: HEIGHT, position: "absolute", top: TOP_PAD, width: 1 },
  dot: { backgroundColor: colors.accent, borderColor: colors.elevated, borderRadius: DOT / 2, borderWidth: 2, height: DOT, position: "absolute", width: DOT },
  touch: { bottom: 0, left: Y_LABEL_W, position: "absolute", top: 0 },
  legend: { alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 10 },
  legendItem: { alignItems: "center", flexDirection: "row", gap: 6 },
  swatch: { borderRadius: 1, height: 3, width: 14 },
  swatchDashed: { backgroundColor: "transparent", borderColor: colors.text, borderStyle: "dashed", borderTopWidth: 1.5, height: 0 },
  legendText: { ...typography.micro, color: colors.mutedMid },
});
