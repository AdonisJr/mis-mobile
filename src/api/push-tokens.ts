import { requestJson } from '@/api/client';
import { readDeviceName } from '@/api/mobile-auth';
import type { PushTokenRequest } from '@/types/notifications';

const PUSH_TOKENS_PATH = '/mis/mobile/push-tokens';

export function registerPushToken(expoPushToken: string): Promise<void> {
  const registration: PushTokenRequest = { token: expoPushToken, device_name: readDeviceName() };
  return requestJson<void>(PUSH_TOKENS_PATH, { method: 'POST', body: JSON.stringify(registration) });
}

export function unregisterPushToken(expoPushToken: string): Promise<void> {
  return requestJson<void>(PUSH_TOKENS_PATH, {
    method: 'DELETE',
    body: JSON.stringify({ token: expoPushToken }),
  });
}
