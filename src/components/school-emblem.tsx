import { useId } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Path, Text, TextPath } from 'react-native-svg';

import type { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type SchoolEmblemProps = { size: number; color: ThemeColor };

const EMBLEM_VIEWBOX = '0 0 120 120';
const TOP_ARC_PATH = 'M 20 60 A 40 40 0 0 1 100 60';
const BOTTOM_ARC_PATH = 'M 16 60 A 44 44 0 0 0 104 60';
const DISC_OPACITY = 0.08;

// Placeholder emblem, not the official school seal — replace with the official seal artwork when the school provides it.
export function SchoolEmblem({ size, color }: SchoolEmblemProps) {
  const theme = useTheme();
  const arcId = useId();
  const topArcId = `${arcId}-top`;
  const bottomArcId = `${arcId}-bottom`;
  const ink = theme[color];

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden>
      <Svg width={size} height={size} viewBox={EMBLEM_VIEWBOX}>
        <Defs>
          <Path id={topArcId} d={TOP_ARC_PATH} />
          <Path id={bottomArcId} d={BOTTOM_ARC_PATH} />
        </Defs>
        <Circle cx="60" cy="60" r="58" fill={ink} fillOpacity={DISC_OPACITY} />
        <Circle cx="60" cy="60" r="56" fill="none" stroke={ink} strokeWidth="2" />
        <Circle cx="60" cy="60" r="34" fill="none" stroke={ink} strokeWidth="1.2" />
        <Text fontSize="8.5" fontWeight="700" letterSpacing="2.2" fill={ink}>
          <TextPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
            SAN ROQUE PARISH
          </TextPath>
        </Text>
        <Text fontSize="8" fontWeight="700" letterSpacing="2.6" fill={ink}>
          <TextPath href={`#${bottomArcId}`} startOffset="50%" textAnchor="middle">
            HIGH SCHOOL · 1952
          </TextPath>
        </Text>
        <Path d="M60 36 v30 M50 46 h20" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
        <Path
          d="M40 72 q10 -6 20 0 q10 -6 20 0 v10 q-10 -6 -20 0 q-10 -6 -20 0 z"
          fill="none"
          stroke={ink}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <Path d="M60 72 v10" stroke={ink} strokeWidth="1.6" />
      </Svg>
    </View>
  );
}
