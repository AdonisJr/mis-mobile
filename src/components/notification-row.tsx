import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppIcon } from '@/components/ui/app-icon';
import { Card } from '@/components/ui/card';
import { StatusChip } from '@/components/ui/status-chip';
import { Spacing } from '@/constants/theme';
import type { InboxNotification } from '@/types/notifications';

const NOON_HOUR = 12;
const DATE_ONLY_LENGTH = 10;
const MONTH_SHORT_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function formatReceivedAt(createdAt: string): string {
  // Date.parse rejects fractions longer than milliseconds on some engines
  const receivedAt = new Date(createdAt.replace(/\.\d+/, ''));
  if (Number.isNaN(receivedAt.getTime())) return createdAt.slice(0, DATE_ONLY_LENGTH);
  const hours = receivedAt.getHours();
  const minutes = String(receivedAt.getMinutes()).padStart(2, '0');
  const suffix = hours >= NOON_HOUR ? 'PM' : 'AM';
  const displayHour = hours % NOON_HOUR === 0 ? NOON_HOUR : hours % NOON_HOUR;
  return `${MONTH_SHORT_NAMES[receivedAt.getMonth()]} ${receivedAt.getDate()}, ${displayHour}:${minutes} ${suffix}`;
}

export type NotificationRowProps = {
  notification: InboxNotification;
  onOpen: (notification: InboxNotification) => void;
};

export function NotificationRow({ notification, onOpen }: NotificationRowProps) {
  const isUnread = notification.read_at === null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${notification.title}. ${notification.body}${isUnread ? ', unread' : ''}`}
      onPress={() => onOpen(notification)}>
      <Card style={styles.card}>
        <AppIcon name="attendance" color="graphic" />
        <View style={styles.text}>
          <ThemedText type="smallBold" themeColor={isUnread ? 'text' : 'textSecondary'}>
            {notification.title}
          </ThemedText>
          <ThemedText type="small">{notification.body}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {formatReceivedAt(notification.created_at)}
          </ThemedText>
        </View>
        {isUnread ? <StatusChip label="New" tone="present" /> : null}
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    flex: 1,
    gap: Spacing.half,
  },
});
