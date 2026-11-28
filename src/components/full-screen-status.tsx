import { ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StatusMessage } from '@/components/status-message';
import { ThemedView } from '@/components/themed-view';
import { SecondaryButton } from '@/components/ui/secondary-button';
import { MaxContentWidth, Spacing } from '@/constants/theme';

export type FullScreenStatusProps = {
  isLoading?: boolean;
  message?: string;
  onRetry?: () => void;
  onSignOut?: () => void;
};

export function FullScreenStatus({ isLoading, message, onRetry, onSignOut }: FullScreenStatusProps) {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {isLoading ? (
          <ActivityIndicator />
        ) : (
          <StatusMessage
            message={message ?? ''}
            actionLabel={onRetry ? 'Retry' : undefined}
            onAction={onRetry}
          />
        )}
        {onSignOut ? <SecondaryButton label="Log out" onPress={onSignOut} /> : null}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    justifyContent: 'center',
    gap: Spacing.three,
  },
});
