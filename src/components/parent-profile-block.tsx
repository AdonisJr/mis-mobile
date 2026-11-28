import { DetailRow } from '@/components/detail-row';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { NO_CHILDREN_MESSAGE } from '@/hooks/use-children';
import type { ApiUser } from '@/types/auth';
import type { MobileChild } from '@/types/children';

const EMAIL_NOT_SET_TEXT = 'Not set';
const NOT_ENROLLED_TEXT = 'Not enrolled';
const SUMMARY_SEPARATOR = ' · ';

export type ParentProfileBlockProps = { user: ApiUser; linkedChildren: MobileChild[] };

function formatChildSummary(child: MobileChild): string {
  return [
    `${child.first_name} ${child.last_name}`,
    child.grade_level?.name ?? NOT_ENROLLED_TEXT,
    child.section?.name ?? NOT_ENROLLED_TEXT,
  ].join(SUMMARY_SEPARATOR);
}

export function ParentProfileBlock({ user, linkedChildren }: ParentProfileBlockProps) {
  return (
    <>
      <Card>
        <DetailRow label="Name" value={user.name} />
        <DetailRow label="Email" value={user.email ?? EMAIL_NOT_SET_TEXT} />
      </Card>
      <Card>
        <ThemedText type="smallBold">Children</ThemedText>
        {linkedChildren.length === 0 ? (
          <ThemedText themeColor="textSecondary">{NO_CHILDREN_MESSAGE}</ThemedText>
        ) : null}
        {linkedChildren.map((child) => (
          <DetailRow key={child.id} label={child.relationship} value={formatChildSummary(child)} />
        ))}
      </Card>
    </>
  );
}
