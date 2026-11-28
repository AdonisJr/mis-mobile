import type { MobileChild } from '@/types/children';

export type NamedRef = { id: number; name: string };

export type ApiUser = { id: number; name: string; email: string | null; roles: string[] };

export type MobileStudent = {
  id: number;
  lrn: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  grade_level: NamedRef | null;
  section: NamedRef | null;
  school_year: NamedRef | null;
};

export type MobileRole = 'student' | 'parent';

export type SessionBody = {
  user: ApiUser;
  student: MobileStudent | null;
  must_change_password: boolean;
  children?: MobileChild[];
};

export type LoginResponse = SessionBody & { token: string };

export type MeResponse = SessionBody;

export type ApiErrorBody = { message?: string; errors?: Record<string, string[]> };
