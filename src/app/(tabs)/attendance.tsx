import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AttendanceDayRow } from '@/components/attendance-day-row';
import { AttendanceSummaryBlock } from '@/components/attendance-summary-block';
import { ChildSelectionStatus } from '@/components/child-selection-status';
import { ChildSwitcher } from '@/components/child-switcher';
import { MonthSwitcher } from '@/components/month-switcher';
import { StatusMessage } from '@/components/status-message';
import { ThemedView } from '@/components/themed-view';
import { ScreenHeader } from '@/components/ui/screen-header';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { ATTENDANCE_EMPTY_MESSAGE, useAttendance } from '@/hooks/use-attendance';
import { useChildren } from '@/hooks/use-children';

export default function AttendanceScreen() {
  const childSelection = useChildren();

  if (!childSelection.isReady) return <ChildSelectionStatus selection={childSelection} />;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {childSelection.isParent ? (
          <ChildSwitcher
            linkedChildren={childSelection.linkedChildren}
            selectedId={childSelection.selectedChild?.id ?? null}
            onSelect={childSelection.selectChild}
          />
        ) : null}
        <AttendanceContent key={childSelection.selectionKey} />
      </SafeAreaView>
    </ThemedView>
  );
}

function AttendanceContent() {
  const childSelection = useChildren();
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
  } = useAttendance(childSelection.selectedChild?.id ?? null);

  function retryLoad() {
    childSelection.refresh();
    reload();
  }

  function renderDayRows() {
    if (attendance === null || attendance.days.length === 0) {
      return <StatusMessage message={ATTENDANCE_EMPTY_MESSAGE} />;
    }
    return attendance.days.map((day) => <AttendanceDayRow key={day.id} day={day} />);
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
      <ScreenHeader title="Attendance">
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
