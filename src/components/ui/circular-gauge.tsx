import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { GaugeValueFont } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const GAUGE_SIZE = 160;
const GAUGE_TICK_COUNT = 40;
const GAUGE_TICK_LENGTH = 14;
const GAUGE_TICK_WIDTH = 4;
const GAUGE_RADIUS = (GAUGE_SIZE - GAUGE_TICK_LENGTH) / 2;
const DEGREES_PER_TICK = 360 / GAUGE_TICK_COUNT;
const MAX_FONT_SIZE_MULTIPLIER = 1.2;
const HEX_RED_START = 1;
const HEX_GREEN_START = 3;
const HEX_BLUE_START = 5;
const HEX_CHANNEL_LENGTH = 2;
const HEX_RADIX = 16;

type Rgb = [number, number, number];
type GaugePalette = Pick<ReturnType<typeof useTheme>, 'graphic' | 'gold'>;

function parseHexChannel(hex: string, start: number): number {
  return parseInt(hex.slice(start, start + HEX_CHANNEL_LENGTH), HEX_RADIX);
}

function parseHexRgb(hex: string): Rgb {
  return [
    parseHexChannel(hex, HEX_RED_START),
    parseHexChannel(hex, HEX_GREEN_START),
    parseHexChannel(hex, HEX_BLUE_START),
  ];
}

function subtractRgb(end: Rgb, start: Rgb): Rgb {
  return [end[0] - start[0], end[1] - start[1], end[2] - start[2]];
}

function scaleRgb(rgb: Rgb, factor: number): Rgb {
  return [rgb[0] * factor, rgb[1] * factor, rgb[2] * factor];
}

function addRgb(base: Rgb, offset: Rgb): Rgb {
  return [base[0] + offset[0], base[1] + offset[1], base[2] + offset[2]];
}

function formatRgb(rgb: Rgb): string {
  return `rgb(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])})`;
}

function buildArcColors(filledTicks: number, palette: GaugePalette): string[] {
  const startRgb = parseHexRgb(palette.graphic);
  const spanRgb = subtractRgb(parseHexRgb(palette.gold), startRgb);
  return Array.from({ length: filledTicks }, (_, index) => {
    const ratio = index / Math.max(filledTicks - 1, 1);
    return formatRgb(addRgb(startRgb, scaleRgb(spanRgb, ratio)));
  });
}

export type CircularGaugeProps = { percent: number; caption: string };

export function CircularGauge({ percent, caption }: CircularGaugeProps) {
  const theme = useTheme();
  const clampedPercent = Math.round(Math.min(Math.max(percent, 0), 100));
  // floor so the ring is full only at 100%
  const filledTicks = Math.floor((clampedPercent / 100) * GAUGE_TICK_COUNT);
  const arcColors = buildArcColors(filledTicks, theme);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={caption}
      accessibilityValue={{ min: 0, max: 100, now: clampedPercent }}
      style={styles.gauge}>
      {Array.from({ length: GAUGE_TICK_COUNT }, (_, index) => (
        <View
          key={index}
          style={[
            styles.tick,
            {
              backgroundColor: index < filledTicks ? arcColors[index] : theme.track,
              transform: [
                { rotate: `${index * DEGREES_PER_TICK}deg` },
                { translateY: -GAUGE_RADIUS },
              ],
            },
          ]}
        />
      ))}
      <View style={styles.centre}>
        <ThemedText type="stat" maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER} style={styles.value}>
          {`${clampedPercent}%`}
        </ThemedText>
        <ThemedText
          type="small"
          themeColor="textSecondary"
          numberOfLines={1}
          adjustsFontSizeToFit
          maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}>
          {caption}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  gauge: {
    width: GAUGE_SIZE,
    height: GAUGE_SIZE,
    alignSelf: 'center',
  },
  tick: {
    position: 'absolute',
    left: (GAUGE_SIZE - GAUGE_TICK_WIDTH) / 2,
    top: (GAUGE_SIZE - GAUGE_TICK_LENGTH) / 2,
    width: GAUGE_TICK_WIDTH,
    height: GAUGE_TICK_LENGTH,
    borderRadius: GAUGE_TICK_WIDTH / 2,
  },
  centre: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: GAUGE_TICK_LENGTH * 2,
  },
  value: {
    fontSize: GaugeValueFont.fontSize,
    lineHeight: GaugeValueFont.lineHeight,
  },
});
