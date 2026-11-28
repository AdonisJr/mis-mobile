import { useState } from 'react';

import AppTabs from '@/components/app-tabs';
import { FullScreenStatus } from '@/components/full-screen-status';
import { useAuth } from '@/hooks/use-auth';
import { ChildrenProvider } from '@/hooks/use-children';

const SESSION_LOAD_FAILED_MESSAGE = 'Could not load your account. Check your connection and try again.';

export default function TabsLayout() {
  const { role, reloadSession, signOut } = useAuth();
  const [isReloading, setIsReloading] = useState(false);

  async function retryLoadSession() {
    if (isReloading) return;
    setIsReloading(true);
    try {
      await reloadSession();
    } finally {
      setIsReloading(false);
    }
  }

  if (role === null) {
    return (
      <FullScreenStatus
        isLoading={isReloading}
        message={SESSION_LOAD_FAILED_MESSAGE}
        onRetry={() => void retryLoadSession()}
        onSignOut={() => void signOut()}
      />
    );
  }

  return (
    <ChildrenProvider>
      <AppTabs />
    </ChildrenProvider>
  );
}
