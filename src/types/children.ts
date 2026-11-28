import type { MobileStudent } from '@/types/auth';

export type ParentRelationship = 'Mother' | 'Father' | 'Guardian' | 'Other';

export type MobileChild = MobileStudent & { relationship: ParentRelationship };

export type ChildrenResponse = { children: MobileChild[] };
