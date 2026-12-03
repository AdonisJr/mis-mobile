import { Image } from 'expo-image';
import { useId, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { PlaidBand } from '@/components/plaid-band';
import { SchoolEmblem } from '@/components/school-emblem';
import { ThemedText } from '@/components/themed-text';
import { SheetOverlap, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const SCHOOL_NAME = 'San Roque Parish High School';
const EYEBROW_TEXT = 'STUDENT & PARENT APP';
const EMBLEM_SIZE = 72;
const LOGIN_PLAID_HEIGHT = 10;
const HERO_HEIGHT = '42%';
const SCHOOL_NAME_FONT = { fontSize: 26, lineHeight: 32 } as const;
const EYEBROW_LETTER_SPACING = 2;
const HERO_BOTTOM_PADDING = SheetOverlap + LOGIN_PLAID_HEIGHT + Spacing.three;
const SCRIM_TOP_OPACITY = 0.3;
const SCRIM_MIDDLE_OPACITY = 0.8;
const SCRIM_BOTTOM_OPACITY = 1;
const SCRIM_MIDDLE_OFFSET = 0.5;

const DECORATIVE_PROPS = {
  accessible: false,
  importantForAccessibility: 'no-hide-descendants',
  accessibilityElementsHidden: true,
} as const;

export function LoginHero() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const scrimId = useId();
  const [heroHeight, setHeroHeight] = useState(0);
  const [textBlockHeight, setTextBlockHeight] = useState(0);

  function readHeroHeight(event: LayoutChangeEvent) {
    setHeroHeight(event.nativeEvent.layout.height);
  }

  function readTextBlockHeight(event: LayoutChangeEvent) {
    setTextBlockHeight(event.nativeEvent.layout.height);
  }

  const availableHeight = heroHeight - insets.top - Spacing.three - HERO_BOTTOM_PADDING;
  const isEmblemShown =
    heroHeight === 0 || textBlockHeight === 0 || availableHeight - textBlockHeight >= EMBLEM_SIZE + Spacing.two;

  return (
    <View onLayout={readHeroHeight} style={[styles.hero, { backgroundColor: theme.heroScrim }]}>
      <View {...DECORATIVE_PROPS} style={StyleSheet.absoluteFill}>
        <Image
          source={require('@/assets/images/campus.jpg')}
          contentFit="cover"
          style={StyleSheet.absoluteFill}
        />
        <Svg style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id={scrimId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={theme.heroScrim} stopOpacity={SCRIM_TOP_OPACITY} />
              <Stop offset={SCRIM_MIDDLE_OFFSET} stopColor={theme.heroScrim} stopOpacity={SCRIM_MIDDLE_OPACITY} />
              <Stop offset="1" stopColor={theme.heroScrim} stopOpacity={SCRIM_BOTTOM_OPACITY} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${scrimId})`} />
        </Svg>
      </View>
      <View style={[styles.content, { paddingTop: insets.top + Spacing.three }]}>
        {isEmblemShown ? <SchoolEmblem size={EMBLEM_SIZE} color="onHero" /> : null}
        <View onLayout={readTextBlockHeight} style={styles.textBlock}>
          <ThemedText
            type="title"
            themeColor="onHero"
            numberOfLines={2}
            adjustsFontSizeToFit
            style={styles.schoolName}>
            {SCHOOL_NAME}
          </ThemedText>
          <ThemedText type="smallBold" themeColor="goldSoft" style={styles.eyebrow}>
            {EYEBROW_TEXT}
          </ThemedText>
        </View>
      </View>
      <View style={styles.plaid}>
        <PlaidBand height={LOGIN_PLAID_HEIGHT} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: HERO_HEIGHT,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingBottom: HERO_BOTTOM_PADDING,
  },
  textBlock: {
    gap: Spacing.one,
  },
  schoolName: {
    ...SCHOOL_NAME_FONT,
    textAlign: 'center',
  },
  eyebrow: {
    letterSpacing: EYEBROW_LETTER_SPACING,
    textAlign: 'center',
  },
  plaid: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: SheetOverlap,
  },
});
