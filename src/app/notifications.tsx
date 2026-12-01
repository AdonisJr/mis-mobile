import { router } from 'expo-router';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NotificationRow } from '@/components/notification-row';
import { StatusMessage } from '@/components/status-message';
import { ThemedView } from '@/components/themed-view';
import { IconButton } from '@/components/ui/icon-button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SecondaryButton } from '@/components/ui/secondary-button';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { NOTIFICATIONS_EMPTY_MESSAGE, useNotifications } from '@/hooks/use-notifications';

const END_REACHED_THRESHOLD = 0.5;

export default function NotificationsScreen() {
  const inbox = useNotifications();
  const hasUnread = inbox.unreadCount > 0;

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  function renderEmpty() {
    if (inbox.isLoading) return <ActivityIndicator />;
    if (inbox.errorMessage) {
      return <StatusMessage message={inbox.errorMessage} actionLabel="Retry" onAction={inbox.reload} />;
    }
    return <StatusMessage message={NOTIFICATIONS_EMPTY_MESSAGE} />;
  }

  function renderFooter() {
    if (inbox.isLoadingMore) return <ActivityIndicator />;
    if (!inbox.errorMessage || inbox.notifications.length === 0) return undefined;
    return <StatusMessage message={inbox.errorMessage} actionLabel="Retry" onAction={inbox.loadMore} />;
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <FlatList
          data={inbox.notifications}
          keyExtractor={(notification) => notification.id}
          renderItem={({ item }) => <NotificationRow notification={item} onOpen={inbox.openNotification} />}
          onEndReached={inbox.loadMore}
          onEndReachedThreshold={END_REACHED_THRESHOLD}
          refreshControl={<RefreshControl refreshing={inbox.isRefreshing} onRefresh={inbox.refresh} />}
          ListHeaderComponent={
            <View style={styles.header}>
              <View style={styles.back}>
                <IconButton icon="previous" accessibilityLabel="Back" onPress={goBack} />
              </View>
              <ScreenHeader title="Notifications" subtitle={hasUnread ? `${inbox.unreadCount} unread` : undefined}>
                {hasUnread ? <SecondaryButton label="Mark all as read" onPress={inbox.markAllRead} /> : null}
              </ScreenHeader>
            </View>
          }
          ListEmptyComponent={renderEmpty()}
          ListFooterComponent={renderFooter()}
          contentContainerStyle={styles.content}
        />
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
  },
  header: {
    gap: Spacing.three,
  },
  back: {
    alignItems: 'flex-start',
  },
  content: {
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
  },
});
