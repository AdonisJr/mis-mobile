import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { KeyboardAvoidingView, StyleSheet } from 'react-native';

import { readErrorMessage } from '@/api/client';
import { ErrorPanel } from '@/components/error-panel';
import { LoginHero } from '@/components/login-hero';
import { LoginSheet } from '@/components/login-sheet';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextField } from '@/components/ui/text-field';
import { useAuth } from '@/hooks/use-auth';

const LOGIN_FAILED_MESSAGE = 'Could not log in. Check your connection and try again.';
const MORNING_GREETING = 'Magandang umaga!';
const AFTERNOON_GREETING = 'Magandang hapon!';
const EVENING_GREETING = 'Magandang gabi!';
const AFTERNOON_START_HOUR = 12;
const EVENING_START_HOUR = 18;
const LOGIN_SUBLINE = 'Log in with your LRN or mobile number.';
const REGISTRAR_FOOTER = "Forgot your password? Ask the registrar's office.";

function formatFilipinoGreeting(date: Date): string {
  const hour = date.getHours();
  if (hour < AFTERNOON_START_HOUR) return MORNING_GREETING;
  if (hour < EVENING_START_HOUR) return AFTERNOON_GREETING;
  return EVENING_GREETING;
}

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isIncomplete = username.trim() === '' || password === '';

  async function submitLogin() {
    if (isIncomplete || isSubmitting) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await signIn(username.trim(), password);
    } catch (error) {
      setErrorMessage(readErrorMessage(error, LOGIN_FAILED_MESSAGE));
      setIsSubmitting(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <StatusBar style="light" />
      <KeyboardAvoidingView behavior="padding" style={styles.container}>
        <LoginHero />
        <LoginSheet>
          <ThemedText type="title" accessibilityRole="header">
            {formatFilipinoGreeting(new Date())}
          </ThemedText>
          <ThemedText themeColor="textSecondary">{LOGIN_SUBLINE}</ThemedText>
          <TextField
            label="LRN or mobile number"
            icon="account"
            value={username}
            onChangeText={setUsername}
            keyboardType="number-pad"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TextField
            label="Password"
            icon="lock"
            canTogglePassword
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />
          {errorMessage ? <ErrorPanel message={errorMessage} /> : null}
          <PrimaryButton
            label="Log in"
            onPress={submitLogin}
            isDisabled={isIncomplete}
            isLoading={isSubmitting}
          />
          <ThemedText type="small" themeColor="textSecondary" style={styles.footer}>
            {REGISTRAR_FOOTER}
          </ThemedText>
        </LoginSheet>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  footer: {
    textAlign: 'center',
  },
});
