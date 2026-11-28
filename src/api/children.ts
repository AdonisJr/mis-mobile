import { requestJson } from '@/api/client';
import type { ChildrenResponse, MobileChild } from '@/types/children';

export async function fetchChildren(): Promise<MobileChild[]> {
  const childrenResponse = await requestJson<ChildrenResponse>('/mis/mobile/children', { method: 'GET' });
  return childrenResponse.children;
}
