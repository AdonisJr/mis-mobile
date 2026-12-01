import { router } from 'expo-router';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChildSelectionStatus } from '@/components/child-selection-status';
import { ChildSwitcher } from '@/components/child-switcher';
import { GeneralAverageBlock } from '@/components/general-average-block';
import { NotificationBell } from '@/components/notification-bell';
import { SchoolYearPicker } from '@/components/school-year-picker';
import { StatusMessage } from '@/components/status-message';
import { SubjectGradeCard } from '@/components/subject-grade-card';
import { ThemedView } from '@/components/themed-view';
import { ScreenHeader } from '@/components/ui/screen-header';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useChildren } from '@/hooks/use-children';
import { GRADES_EMPTY_MESSAGE, useGrades } from '@/hooks/use-grades';
import { useNotifications } from '@/hooks/use-notifications';

export default function GradesScreen() {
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
        <GradesContent key={childSelection.selectionKey} />
      </SafeAreaView>
    </ThemedView>
  );
}

function GradesContent() {
  const childSelection = useChildren();
  const { unreadCount } = useNotifications();
  const {
    grades,
    errorMessage,
    isLoading,
    isRefreshing,
    hasSubmittedGrades,
    selectSchoolYear,
    reload,
    refresh,
  } = useGrades(childSelection.selectedChild?.id ?? null);

  function retryLoad() {
    childSelection.refresh();
    reload();
  }

  function renderGradesBody() {
    if (isLoading) return <ActivityIndicator />;
    if (errorMessage) {
      return <StatusMessage message={errorMessage} actionLabel="Retry" onAction={retryLoad} />;
    }
    if (!grades || !hasSubmittedGrades) return <StatusMessage message={GRADES_EMPTY_MESSAGE} />;
    return (
      <>
        {grades.subjects.map((row) => (
          <SubjectGradeCard key={row.curriculum_entry_id} row={row} />
        ))}
        {grades.general_averages.map((average) => (
          <GeneralAverageBlock key={average.term_number ?? 0} average={average} />
        ))}
      </>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} />}>
      <ScreenHeader
        title="Grades"
        subtitle={grades?.school_year?.name}
        trailing={<NotificationBell unreadCount={unreadCount} onPress={() => router.push('/notifications')} />}>
        <SchoolYearPicker
          schoolYears={grades?.school_years ?? []}
          selectedId={grades?.school_year?.id ?? null}
          onSelect={selectSchoolYear}
        />
      </ScreenHeader>
      {renderGradesBody()}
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
