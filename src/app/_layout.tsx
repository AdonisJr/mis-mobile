import { Fraunces_600SemiBold, Fraunces_700Bold } from '@expo-google-fonts/fraunces';
import { PlusJakartaSans_500Medium, PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { Colors } from '@/constants/theme';
import { AppearanceProvider } from '@/hooks/use-appearance';
import { AuthProvider, useAuth } from '@/hooks/use-auth';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { NotificationsProvider } from '@/hooks/use-notifications';

SplashScreen.preventAutoHideAsync();

const SIGNED_IN_SCOPE = 'signed-in';
const SIGNED_OUT_SCOPE = 'signed-out';

const BRAND_FONTS = {
  Fraunces_600SemiBold,
  Fraunces_700Bold,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_700Bold,
};

const NAVIGATION_THEMES = {
  light: {
    ...DefaultTheme,
    colors: { ...DefaultTheme.colors, background: Colors.light.background },
  },
  dark: {
    ...DarkTheme,
    colors: { ...DarkTheme.colors, background: Colors.dark.background },
  },
};

function RootStack() {
  const { isRestoring, isSignedIn, mustChangePassword } = useAuth();
  if (isRestoring) return null;
  const canUseInbox = isSignedIn && !mustChangePassword;

  return (
    <NotificationsProvider key={canUseInbox ? SIGNED_IN_SCOPE : SIGNED_OUT_SCOPE} isEnabled={canUseInbox}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!isSignedIn}>
          <Stack.Screen name="login" />
        </Stack.Protected>
        <Stack.Protected guard={canUseInbox}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="notifications" dangerouslySingular />
        </Stack.Protected>
        <Stack.Protected guard={isSignedIn}>
          <Stack.Screen name="change-password" />
        </Stack.Protected>
      </Stack>
    </NotificationsProvider>
  );
}

function ThemedRoot() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={NAVIGATION_THEMES[colorScheme]}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <AuthProvider>
        <AnimatedSplashOverlay />
        <RootStack />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [hasLoadedFonts, fontLoadError] = useFonts(BRAND_FONTS);
  // the native splash stays up until AnimatedSplashOverlay mounts; a font error falls back to system fonts instead of holding the splash
  if (!hasLoadedFonts && !fontLoadError) return null;

  return (
    <AppearanceProvider>
      <ThemedRoot />
    </AppearanceProvider>
  );
}
