import { router } from 'expo-router';
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useState,
  type PropsWithChildren,
} from 'react';
import { AppState } from 'react-native';

import { readErrorMessage } from '@/api/client';
import { fetchNotifications, markAllNotificationsRead, markNotificationRead } from '@/api/notifications';
import { useAuth } from '@/hooks/use-auth';
import { usePushNotifications } from '@/hooks/use-push-notifications';
import type {
  InboxNotification,
  NotificationInboxResponse,
  NotificationTarget,
  PushEvent,
} from '@/types/notifications';

const NOTIFICATIONS_LOAD_FAILED_MESSAGE = 'Could not load notifications.';
export const NOTIFICATIONS_EMPTY_MESSAGE = 'No notifications yet.';
const FIRST_PAGE = 1;

type InboxState = {
  notifications: InboxNotification[];
  unreadCount: number;
  currentPage: number;
  lastPage: number;
};

type InboxRequest = { page: number; sequence: number };

export type NotificationInbox = {
  notifications: InboxNotification[];
  unreadCount: number;
  isLoading: boolean;
  isRefreshing: boolean;
  isLoadingMore: boolean;
  errorMessage: string | null;
  reload: () => void;
  refresh: () => void;
  loadMore: () => void;
  markAllRead: () => void;
  openNotification: (notification: InboxNotification) => void;
};

const EMPTY_INBOX: InboxState = { notifications: [], unreadCount: 0, currentPage: 0, lastPage: 0 };

const NotificationsContext = createContext<NotificationInbox | null>(null);

function applyInboxPage(current: InboxState, response: NotificationInboxResponse): InboxState {
  const knownIds = new Set(current.notifications.map((notification) => notification.id));
  const isFirstPage = response.meta.current_page === FIRST_PAGE;
  const appendedNotifications = response.notifications.filter((notification) => !knownIds.has(notification.id));
  return {
    notifications: isFirstPage ? response.notifications : [...current.notifications, ...appendedNotifications],
    unreadCount: response.unread_count,
    currentPage: response.meta.current_page,
    lastPage: response.meta.last_page,
  };
}

function markInboxItemRead(current: InboxState, notificationId: string): InboxState {
  const readAt = new Date().toISOString();
  return {
    ...current,
    unreadCount: Math.max(0, current.unreadCount - 1),
    notifications: current.notifications.map((notification) =>
      notification.id === notificationId ? { ...notification, read_at: readAt } : notification,
    ),
  };
}

function markAllInboxItemsRead(current: InboxState): InboxState {
  const readAt = new Date().toISOString();
  return {
    ...current,
    unreadCount: 0,
    notifications: current.notifications.map((notification) => ({
      ...notification,
      read_at: notification.read_at ?? readAt,
    })),
  };
}

function openAttendanceTarget(target: NotificationTarget): void {
  if (router.canDismiss()) router.dismissAll();
  router.navigate({
    pathname: '/attendance',
    params: {
      student_id: String(target.studentId),
      date: target.date,
      opened_at: String(Date.now()),
    },
  });
}

export function NotificationsProvider({ isEnabled, children }: PropsWithChildren<{ isEnabled: boolean }>) {
  const { role } = useAuth();
  const [inbox, setInbox] = useState<InboxState>(EMPTY_INBOX);
  const [inboxRequest, setInboxRequest] = useState<InboxRequest>({ page: FIRST_PAGE, sequence: 0 });
  const [isLoading, setIsLoading] = useState(isEnabled);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isEnabled) return;
    let isCancelled = false;

    async function loadInboxPage() {
      try {
        const inboxResponse = await fetchNotifications(inboxRequest.page);
        if (isCancelled) return;
        setInbox((current) => applyInboxPage(current, inboxResponse));
        setErrorMessage(null);
      } catch (error) {
        if (isCancelled) return;
        setErrorMessage(readErrorMessage(error, NOTIFICATIONS_LOAD_FAILED_MESSAGE));
      }
      setIsLoading(false);
      setIsRefreshing(false);
      setIsLoadingMore(false);
    }
    void loadInboxPage();

    return () => {
      isCancelled = true;
    };
  }, [isEnabled, inboxRequest]);

  const syncOnActive = useEffectEvent(syncInbox);

  useEffect(() => {
    if (!isEnabled) return;
    const subscription = AppState.addEventListener('change', (appState) => {
      if (appState === 'active') syncOnActive();
    });
    return () => subscription.remove();
  }, [isEnabled]);

  function syncInbox() {
    setInboxRequest((current) => ({ page: FIRST_PAGE, sequence: current.sequence + 1 }));
  }

  function reload() {
    setIsLoading(true);
    setErrorMessage(null);
    syncInbox();
  }

  function refresh() {
    setIsRefreshing(true);
    syncInbox();
  }

  function loadMore() {
    if (isLoadingMore || inbox.currentPage >= inbox.lastPage) return;
    setIsLoadingMore(true);
    setInboxRequest((current) => ({ page: inbox.currentPage + 1, sequence: current.sequence + 1 }));
  }

  function markRead(notification: InboxNotification) {
    if (notification.read_at !== null) return;
    setInbox((current) => markInboxItemRead(current, notification.id));
    markNotificationRead(notification.id).catch(syncInbox);
  }

  function markAllRead() {
    setInbox(markAllInboxItemsRead);
    markAllNotificationsRead().catch(syncInbox);
  }

  function openNotification(notification: InboxNotification) {
    markRead(notification);
    openAttendanceTarget({
      studentId: notification.data.student_id,
      date: notification.data.date,
      notificationId: notification.id,
    });
  }

  function receivePushEvent(event: PushEvent) {
    if (event.type === 'received') {
      syncInbox();
      return;
    }
    const { notificationId } = event.target;
    if (notificationId === null) syncInbox();
    else void markNotificationRead(notificationId).catch(() => undefined).then(syncInbox);
    openAttendanceTarget(event.target);
  }

  // registration waits for a resolved role, so the offline-restore status screen never prompts
  usePushNotifications(isEnabled && role !== null, receivePushEvent);

  return (
    <NotificationsContext.Provider
      value={{
        notifications: inbox.notifications,
        unreadCount: inbox.unreadCount,
        isLoading,
        isRefreshing,
        isLoadingMore,
        errorMessage,
        reload,
        refresh,
        loadMore,
        markAllRead,
        openNotification,
      }}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications(): NotificationInbox {
  const notificationInbox = useContext(NotificationsContext);
  if (!notificationInbox) throw new Error('useNotifications must be used inside NotificationsProvider');
  return notificationInbox;
}
