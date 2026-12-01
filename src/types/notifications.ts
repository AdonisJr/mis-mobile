export type AttendanceNotificationData = { student_id: number; date: string; scan_id: number };

export type InboxNotification = {
  id: string;
  title: string;
  body: string;
  data: AttendanceNotificationData;
  read_at: string | null;
  created_at: string;
};

export type PageMeta = { current_page: number; last_page: number; per_page: number; total: number };

export type NotificationInboxResponse = {
  notifications: InboxNotification[];
  unread_count: number;
  meta: PageMeta;
};

export type PushTokenRequest = { token: string; device_name: string };

export type NotificationTarget = { studentId: number; date: string; notificationId: string | null };

export type PushEvent = { type: 'received' } | { type: 'opened'; target: NotificationTarget };
