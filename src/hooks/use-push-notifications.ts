import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { useEffect, useEffectEvent } from 'react';
import { Platform } from 'react-native';

import { registerPushToken, unregisterPushToken } from '@/api/push-tokens';
import type { NotificationTarget, PushEvent } from '@/types/notifications';

const ANDROID_CHANNEL_ID = 'default';
const ANDROID_CHANNEL_NAME = 'Attendance';
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const UNREGISTER_WAIT_MS = 3000;

let pushRegistration: Promise<string | null> | null = null;
let lastOpenedPushId: string | null = null;

function readEasProjectId(): string | null {
  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  return typeof projectId === 'string' && projectId !== '' ? projectId : null;
}

async function requestPushPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: ANDROID_CHANNEL_NAME,
      importance: AndroidImportance.HIGH,
    });
  }
  const permissions = await Notifications.getPermissionsAsync();
  if (permissions.granted) return true;
  if (!permissions.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

async function obtainExpoPushToken(): Promise<string | null> {
  if (Platform.OS === 'web' || !Device.isDevice) return null;
  const projectId = readEasProjectId();
  if (projectId === null) return null;
  if (!(await requestPushPermission())) return null;
  return (await Notifications.getExpoPushTokenAsync({ projectId })).data;
}

async function registerDevicePushToken(): Promise<string | null> {
  const expoPushToken = await obtainExpoPushToken();
  if (expoPushToken === null) return null;
  await registerPushToken(expoPushToken);
  return expoPushToken;
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export async function unregisterDevicePushToken(): Promise<void> {
  // a stalled registration (offline) must never keep sign-out waiting
  const registeredToken = await Promise.race([
    pushRegistration ?? Promise.resolve(null),
    wait(UNREGISTER_WAIT_MS).then(() => null),
  ]);
  pushRegistration = null;
  if (registeredToken === null) return;
  await unregisterPushToken(registeredToken).catch(() => undefined);
}

function toPositiveInteger(value: unknown): number | null {
  const parsedNumber = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof parsedNumber !== 'number' || !Number.isInteger(parsedNumber)) return null;
  return parsedNumber > 0 ? parsedNumber : null;
}

function readPushTarget(response: Notifications.NotificationResponse): NotificationTarget | null {
  const pushData: Record<string, unknown> = response.notification.request.content.data ?? {};
  const studentId = toPositiveInteger(pushData.student_id);
  const date = pushData.date;
  if (studentId === null || typeof date !== 'string' || !DATE_PATTERN.test(date)) return null;
  const notificationId = typeof pushData.notification_id === 'string' ? pushData.notification_id : null;
  return { studentId, date, notificationId };
}

export function usePushNotifications(isEnabled: boolean, onPushEvent: (event: PushEvent) => void): void {
  const emitPushEvent = useEffectEvent(onPushEvent);

  useEffect(() => {
    if (!isEnabled) return;
    // push is best-effort: any failure leaves the inbox working
    pushRegistration = registerDevicePushToken().catch(() => null);
  }, [isEnabled]);

  useEffect(() => {
    if (!isEnabled || Platform.OS === 'web') return;

    function openPushResponse(response: Notifications.NotificationResponse | null) {
      if (response === null) return;
      if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
      if (response.notification.request.identifier === lastOpenedPushId) return;
      lastOpenedPushId = response.notification.request.identifier;
      Notifications.clearLastNotificationResponse();
      const target = readPushTarget(response);
      emitPushEvent(target === null ? { type: 'received' } : { type: 'opened', target });
    }

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
    openPushResponse(Notifications.getLastNotificationResponse());
    const receivedSubscription = Notifications.addNotificationReceivedListener(() =>
      emitPushEvent({ type: 'received' }),
    );
    const responseSubscription = Notifications.addNotificationResponseReceivedListener(openPushResponse);

    return () => {
      receivedSubscription.remove();
      responseSubscription.remove();
      Notifications.setNotificationHandler(null);
    };
  }, [isEnabled]);
}
