import { buildQueryString, requestJson } from '@/api/client';
import type { AttendanceMonthResponse } from '@/types/attendance';

export async function fetchAttendanceMonth(
  studentId: number | null,
  month: string | null,
): Promise<AttendanceMonthResponse> {
  const query = buildQueryString({ student_id: studentId, month });
  return requestJson<AttendanceMonthResponse>(`/mis/mobile/attendance${query}`, { method: 'GET' });
}
