import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AttendanceDayRow } from '@/components/attendance-day-row';
import { AttendanceSummaryBlock } from '@/components/attendance-summary-block';
import { ChildSelectionStatus } from '@/components/child-selection-status';
import { ChildSwitcher } from '@/components/child-switcher';
import { MonthSwitcher } from '@/components/month-switcher';
import { NotificationBell } from '@/components/notification-bell';
import { StatusMessage } from '@/components/status-message';
import { ThemedView } from '@/components/themed-view';
import { ScreenHeader } from '@/components/ui/screen-header';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { ATTENDANCE_EMPTY_MESSAGE, useAttendance } from '@/hooks/use-attendance';
import { useChildren } from '@/hooks/use-children';
import { useNotifications } from '@/hooks/use-notifications';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_LENGTH = 7;

type AttendanceParams = { student_id?: string; date?: string; opened_at?: string };

function readTargetDate(date: string | undefined): string | null {
  return date !== undefined && DATE_PATTERN.test(date) ? date : null;
}

function readRequestedChildId(value: string | undefined): number | null {
  const childId = Number(value);
  return Number.isInteger(childId) && childId > 0 ? childId : null;
}

export default function AttendanceScreen() {
  const childSelection = useChildren();
  const { selectChild, selectedChild, isParent, linkedChildren } = childSelection;
  const params = useLocalSearchParams<AttendanceParams>();
  const openedAt = params.opened_at;
  const requestedChildId = readRequestedChildId(params.student_id);
  const isRequestedChildLinked = linkedChildren.some((child) => child.id === requestedChildId);

  useEffect(() => {
    if (!isParent || !isRequestedChildLinked || requestedChildId === null) return;
    selectChild(requestedChildId);
  }, [isParent, isRequestedChildLinked, requestedChildId, openedAt, selectChild]);

  if (!childSelection.isReady) return <ChildSelectionStatus selection={childSelection} />;

  // a target applies only to the child it arrived with; a student has no switcher
  const isTargetChildSelected = !isParent || selectedChild?.id === requestedChildId;
  const targetDate = isTargetChildSelected ? readTargetDate(params.date) : null;

  function switchChild(childId: number) {
    if (childId !== requestedChildId) {
      router.setParams({ student_id: undefined, date: undefined, opened_at: undefined });
    }
    selectChild(childId);
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {isParent ? (
          <ChildSwitcher
            linkedChildren={linkedChildren}
            selectedId={selectedChild?.id ?? null}
            onSelect={switchChild}
          />
        ) : null}
        <AttendanceContent
          key={`${childSelection.selectionKey}:${openedAt ?? 'none'}`}
          targetDate={targetDate}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

function AttendanceContent({ targetDate }: { targetDate: string | null }) {
  const childSelection = useChildren();
  const { unreadCount } = useNotifications();
  const {
    attendance,
    selectedMonth,
    errorMessage,
    isLoading,
    isRefreshing,
    canSelectNextMonth,
    selectPreviousMonth,
    selectNextMonth,
    reload,
    refresh,
  } = useAttendance(childSelection.selectedChild?.id ?? null, targetDate?.slice(0, MONTH_LENGTH) ?? null);

  function retryLoad() {
    childSelection.refresh();
    reload();
  }

  function renderDayRows() {
    if (attendance === null || attendance.days.length === 0) {
      return <StatusMessage message={ATTENDANCE_EMPTY_MESSAGE} />;
    }
    return attendance.days.map((day) => (
      <AttendanceDayRow key={day.id} day={day} isHighlighted={day.date === targetDate} />
    ));
  }

  function renderAttendanceBody() {
    if (isLoading) return <ActivityIndicator />;
    if (errorMessage) {
      return <StatusMessage message={errorMessage} actionLabel="Retry" onAction={retryLoad} />;
    }
    if (!attendance) return <StatusMessage message={ATTENDANCE_EMPTY_MESSAGE} />;
    return (
      <>
        <AttendanceSummaryBlock summary={attendance.summary} />
        {renderDayRows()}
      </>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} />}>
      <ScreenHeader
        title="Attendance"
        trailing={<NotificationBell unreadCount={unreadCount} onPress={() => router.push('/notifications')} />}>
        {selectedMonth ? (
          <MonthSwitcher
            month={selectedMonth}
            canSelectNext={canSelectNextMonth}
            onSelectPrevious={selectPreviousMonth}
            onSelectNext={selectNextMonth}
          />
        ) : null}
      </ScreenHeader>
      {renderAttendanceBody()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  content: {
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.three,
  },
});
