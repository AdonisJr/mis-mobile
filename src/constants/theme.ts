import '@/global.css';

export const Colors = {
  light: {
    text: '#102B28',
    textSecondary: '#5B6B67',
    background: '#FBF8F1',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#F3ECDC',
    accent: '#12514F',
    onAccent: '#FBF8F1',
    danger: '#B42318',
    border: '#6F7F7B',
    track: '#D3F6F3',
    graphic: '#126B69',
    tabBar: '#0B3735',
    tabBarIcon: '#FBF8F199',
    statusPresentBackground: '#D8F2DF',
    statusPresentText: '#17502B',
    statusLateBackground: '#F2DC9B',
    statusLateText: '#7A4B00',
    statusTimedOutBackground: '#F3ECDC',
    statusTimedOutText: '#475467',
    gold: '#C9971F',
    goldSoft: '#F2DC9B',
    onGoldSoft: '#062625',
    heroBackground: '#12514F',
    heroScrim: '#062625',
    onHero: '#FBF8F1',
    hairline: '#E4E0D4',
    dangerSoft: '#FDECEA',
    plaidBase: '#1A6433',
    plaidThread: '#FFFFFF14',
    plaidShadow: '#0000002E',
    plaidGold: '#F2DC9B2E',
  },
  dark: {
    text: '#FBF8F1',
    textSecondary: '#FBF8F1A6',
    background: '#062625',
    backgroundElement: '#0B3735',
    backgroundSelected: '#12514F',
    accent: '#F2DC9B',
    onAccent: '#062625',
    danger: '#FF8A7A',
    border: '#1AA8A3',
    track: '#12514F',
    graphic: '#36C4BE',
    tabBar: '#0B3735',
    tabBarIcon: '#FBF8F199',
    statusPresentBackground: '#123F23',
    statusPresentText: '#D8F2DF',
    statusLateBackground: '#3D2E0F',
    statusLateText: '#E8B85C',
    statusTimedOutBackground: '#3A3528',
    statusTimedOutText: '#F3ECDC',
    gold: '#C9971F',
    goldSoft: '#F2DC9B',
    onGoldSoft: '#062625',
    heroBackground: '#12514F',
    heroScrim: '#062625',
    onHero: '#FBF8F1',
    hairline: '#12514F',
    dangerSoft: '#3D1A16',
    plaidBase: '#1A6433',
    plaidThread: '#FFFFFF14',
    plaidShadow: '#0000002E',
    plaidGold: '#F2DC9B2E',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = {
  display: 'Fraunces_600SemiBold',
  displayBold: 'Fraunces_700Bold',
  sans: 'PlusJakartaSans_500Medium',
  sansBold: 'PlusJakartaSans_700Bold',
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = { chip: 12, field: 16, card: 24, sheet: 28, pill: 999 } as const;
export const TouchTarget = 44;
export const PillButtonHeight = 52;
export const StatFont = { fontSize: 40, lineHeight: 46 } as const;
export const GaugeValueFont = { fontSize: 32, lineHeight: 38 } as const;
export const TabBarItemSize = 52;
export const TabBarHeight = TabBarItemSize + Spacing.two * 2;
export const BottomTabInset = TabBarHeight + Spacing.three;
export const SheetOverlap = Spacing.four;
// matches the app.json splash colour so the overlay hands off to the native splash without a flash
export const SplashBackground = '#12514F';
export const MaxContentWidth = 800;
