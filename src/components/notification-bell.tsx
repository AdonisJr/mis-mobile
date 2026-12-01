import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconButton } from '@/components/ui/icon-button';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const BADGE_SIZE = 20;
const MAX_BADGE_COUNT = 99;
const BADGE_FONT = { fontSize: 12, lineHeight: 16 };

export type NotificationBellProps = { unreadCount: number; onPress: () => void };

export function NotificationBell({ unreadCount, onPress }: NotificationBellProps) {
  const theme = useTheme();
  const hasUnread = unreadCount > 0;

  return (
    <View style={styles.container}>
      <IconButton
        icon="notifications"
        accessibilityLabel={hasUnread ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        onPress={onPress}
      />
      {hasUnread ? (
        <View pointerEvents="none" style={[styles.badge, { backgroundColor: theme.accent }]}>
          <ThemedText type="smallBold" themeColor="onAccent" style={BADGE_FONT}>
            {unreadCount > MAX_BADGE_COUNT ? `${MAX_BADGE_COUNT}+` : String(unreadCount)}
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -Spacing.one,
    right: -Spacing.one,
    minWidth: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.one,
  },
});
