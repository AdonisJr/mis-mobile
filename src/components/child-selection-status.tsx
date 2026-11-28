import { FullScreenStatus } from '@/components/full-screen-status';
import { NO_CHILDREN_MESSAGE, type ChildSelection } from '@/hooks/use-children';

export type ChildSelectionStatusProps = { selection: ChildSelection };

export function ChildSelectionStatus({ selection }: ChildSelectionStatusProps) {
  return (
    <FullScreenStatus
      isLoading={selection.isLoading}
      message={selection.errorMessage ?? NO_CHILDREN_MESSAGE}
      onRetry={selection.errorMessage ? selection.reload : undefined}
    />
  );
}
