import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { PlaidBand } from '@/components/plaid-band';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const HERO_PHOTO_OPACITY = 0.2;
const HERO_PLAID_HEIGHT = Spacing.two;

export type HeroCardProps = { title: string; subtitle: string };

export function HeroCard({ title, subtitle }: HeroCardProps) {
  const theme = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: theme.heroBackground }]}>
      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={styles.photo}>
        <Image
          source={require('@/assets/images/campus.jpg')}
          contentFit="cover"
          style={StyleSheet.absoluteFill}
        />
      </View>
      <View style={styles.content}>
        <ThemedText type="title" themeColor="onHero" accessibilityRole="header">
          {title}
        </ThemedText>
        <ThemedText type="small" themeColor="onHero">
          {subtitle}
        </ThemedText>
      </View>
      <View style={styles.plaid}>
        <PlaidBand height={HERO_PLAID_HEIGHT} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    overflow: 'hidden',
  },
  photo: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: '50%',
    opacity: HERO_PHOTO_OPACITY,
  },
  content: {
    padding: Spacing.four,
    paddingBottom: Spacing.four + HERO_PLAID_HEIGHT,
    gap: Spacing.one,
  },
  plaid: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
});
