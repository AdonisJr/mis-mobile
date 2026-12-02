import { router } from 'expo-router';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { countRecordedDays } from '@/components/attendance-summary-block';
import { HeroCard } from '@/components/hero-card';
import { HomeGradesCard } from '@/components/home-grades-card';
import { HomeMonthCard } from '@/components/home-month-card';
import { ChildSelectionStatus } from '@/components/child-selection-status';
import { ChildSwitcher } from '@/components/child-switcher';
import { HomeTodayCard } from '@/components/home-today-card';
import { NotificationBell } from '@/components/notification-bell';
import { SchoolEmblem } from '@/components/school-emblem';
import { StatusMessage } from '@/components/status-message';
import { ThemedView } from '@/components/themed-view';
import { Avatar } from '@/components/ui/avatar';
import { ScreenHeader } from '@/components/ui/screen-header';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useAttendance } from '@/hooks/use-attendance';
import { useChildren } from '@/hooks/use-children';
import { useGrades } from '@/hooks/use-grades';
import { useNotifications } from '@/hooks/use-notifications';
import { useProfile, type ProfileState } from '@/hooks/use-profile';
import type { AttendanceMonthResponse } from '@/types/attendance';
import type { ApiUser, MobileStudent } from '@/types/auth';
import type { MobileChild } from '@/types/children';

const HOME_EMPTY_MESSAGE = 'Nothing to show yet. Attendance and grades will appear here.';
const HOME_GREETING_FALLBACK = 'Hi there';
const HOME_HEADER_TITLE = 'SRPHS';
const HOME_EMBLEM_SIZE = 40;
const HOME_SUBTITLE ='Here is your day at school.';
// a non-breaking space keeps the greeting line at its final height while the profile loads
const HOME_GREETING_PLACEHOLDER = '\u00a0';

function formatGreeting(student: MobileStudent | null, user: ApiUser | null): string {
  if (student) return `Hi, ${student.first_name}`;
  if (!user) return HOME_GREETING_FALLBACK;
  const [firstName] = user.name.trim().split(/\s+/);
  return `Hi, ${firstName}`;
}

function formatHomeSubtitle(selectedChild: MobileChild | null): string {
  if (!selectedChild) return HOME_SUBTITLE;
  return `Here is ${selectedChild.first_name}'s day at school.`;
}

function hasAttendanceData(attendance: AttendanceMonthResponse | null): boolean {
  return attendance !== null && (attendance.days.length > 0 || countRecordedDays(attendance.summary) > 0);
}

export default function HomeScreen() {
  const profile = useProfile();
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
        <HomeContent key={childSelection.selectionKey} profile={profile} />
      </SafeAreaView>
    </ThemedView>
  );
}

function HomeContent({ profile }: { profile: ProfileState }) {
  const childSelection = useChildren();
  const { unreadCount } = useNotifications();
  const studentId = childSelection.selectedChild?.id ?? null;
  const attendance = useAttendance(studentId);
  const grades = useGrades(studentId);

  function retryFailedSources() {
    if (attendance.errorMessage) attendance.reload();
    if (grades.errorMessage) grades.reload();
  }

  function refreshHome() {
    childSelection.refresh();
    attendance.refresh();
    grades.refresh();
  }

  function renderHomeBody() {
    if (attendance.isLoading || grades.isLoading) return <ActivityIndicator />;
    const failureMessage = attendance.errorMessage ?? grades.errorMessage;
    if (failureMessage) {
      return <StatusMessage message={failureMessage} actionLabel="Retry" onAction={retryFailedSources} />;
    }
    if (!hasAttendanceData(attendance.attendance) && !grades.hasSubmittedGrades) {
      return <StatusMessage message={HOME_EMPTY_MESSAGE} />;
    }
    return (
      <>
        <HomeTodayCard days={attendance.attendance?.days ?? []} />
        {attendance.attendance ? <HomeMonthCard summary={attendance.attendance.summary} /> : null}
        {grades.grades ? (
          <HomeGradesCard grades={grades.grades} onViewGrades={() => router.navigate('/grades')} />
        ) : null}
      </>
    );
  }

  const { student, user } = profile;

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={attendance.isRefreshing || grades.isRefreshing}
          onRefresh={refreshHome}
        />
      }>
      <ScreenHeader
        title={HOME_HEADER_TITLE}
        leading={<SchoolEmblem size={HOME_EMBLEM_SIZE} color="accent" />}
        trailing={
          <>
            {student ? <Avatar firstName={student.first_name} lastName={student.last_name} /> : null}
            <NotificationBell unreadCount={unreadCount} onPress={() => router.push('/notifications')} />
          </>
        }
      />
      <HeroCard
        title={profile.isLoading ? HOME_GREETING_PLACEHOLDER : formatGreeting(student, user)}
        subtitle={formatHomeSubtitle(childSelection.selectedChild)}
      />
      {renderHomeBody()}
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
