import { buildQueryString, requestJson } from '@/api/client';
import type { NotificationInboxResponse } from '@/types/notifications';

const NOTIFICATIONS_PATH = '/mis/mobile/notifications';

export function fetchNotifications(page: number): Promise<NotificationInboxResponse> {
  return requestJson<NotificationInboxResponse>(`${NOTIFICATIONS_PATH}${buildQueryString({ page })}`, {
    method: 'GET',
  });
}

export function markNotificationRead(notificationId: string): Promise<void> {
  return requestJson<void>(`${NOTIFICATIONS_PATH}/${encodeURIComponent(notificationId)}/read`, {
    method: 'PUT',
  });
}

export function markAllNotificationsRead(): Promise<void> {
  return requestJson<void>(`${NOTIFICATIONS_PATH}/read-all`, { method: 'PUT' });
}
