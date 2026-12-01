import * as SecureStore from 'expo-secure-store';
import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';

import { ApiError, configureSessionHandlers, setAuthToken } from '@/api/client';
import { changePassword as changeMobilePassword, fetchMe, loginMobileUser, logoutMobileUser } from '@/api/mobile-auth';
import { unregisterDevicePushToken } from '@/hooks/use-push-notifications';
import type { ApiUser, MobileRole, SessionBody } from '@/types/auth';

const TOKEN_STORAGE_KEY = 'mis.auth-token';
const HTTP_UNAUTHORIZED = 401;
const HTTP_NOT_FOUND = 404;
const PARENT_ROLE = 'parent';

type AuthSession = { mustChangePassword: boolean; role: MobileRole | null };

type AuthContextValue = {
  isRestoring: boolean;
  isSignedIn: boolean;
  mustChangePassword: boolean;
  role: MobileRole | null;
  signIn: (username: string, password: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  signOut: () => Promise<void>;
  reloadSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function clearStoredSession(): Promise<void> {
  setAuthToken(null);
  await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY).catch(() => undefined);
}

function isRejectedSession(error: unknown): boolean {
  if (!(error instanceof ApiError)) return false;
  return error.status === HTTP_UNAUTHORIZED || error.status === HTTP_NOT_FOUND;
}

async function readStoredToken(): Promise<string | null> {
  // SecureStore throws where it is unsupported (web); that means signed out
  return SecureStore.getItemAsync(TOKEN_STORAGE_KEY).catch(() => null);
}

function resolveMobileRole(user: ApiUser): MobileRole {
  return user.roles.includes(PARENT_ROLE) ? 'parent' : 'student';
}

function toAuthSession(sessionBody: SessionBody): AuthSession {
  return { mustChangePassword: sessionBody.must_change_password, role: resolveMobileRole(sessionBody.user) };
}

async function loadStoredSession(): Promise<AuthSession | null> {
  const storedToken = await readStoredToken();
  if (!storedToken) return null;

  setAuthToken(storedToken);
  try {
    const meResponse = await fetchMe();
    return toAuthSession(meResponse);
  } catch (error) {
    // offline restore keeps the session; the role stays unknown until /me answers
    if (!isRejectedSession(error)) return { mustChangePassword: false, role: null };
    await clearStoredSession();
    return null;
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    let isCancelled = false;
    configureSessionHandlers({
      onUnauthorized: () => {
        void clearStoredSession();
        setSession(null);
      },
      onPasswordChangeRequired: () => {
        setSession((current) => current && { ...current, mustChangePassword: true });
      },
    });

    async function restoreSession() {
      const restoredSession = await loadStoredSession();
      if (isCancelled) return;
      setSession(restoredSession);
      setIsRestoring(false);
    }
    void restoreSession();

    return () => {
      isCancelled = true;
    };
  }, []);

  async function signIn(username: string, password: string) {
    const loginResponse = await loginMobileUser(username, password);
    setAuthToken(loginResponse.token);
    await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, loginResponse.token);
    setSession(toAuthSession(loginResponse));
  }

  async function changePassword(currentPassword: string, newPassword: string) {
    await changeMobilePassword(currentPassword, newPassword);
    setSession((current) => current && { ...current, mustChangePassword: false });
  }

  async function signOut() {
    // logout must always succeed locally, even when the token is already revoked or the network is down
    await unregisterDevicePushToken();
    await logoutMobileUser().catch(() => undefined);
    await clearStoredSession();
    setSession(null);
  }

  async function reloadSession() {
    setSession(await loadStoredSession());
  }

  return (
    <AuthContext.Provider
      value={{
        isRestoring,
        isSignedIn: session !== null,
        mustChangePassword: session?.mustChangePassword ?? false,
        role: session?.role ?? null,
        signIn,
        changePassword,
        signOut,
        reloadSession,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const authContext = useContext(AuthContext);
  if (!authContext) throw new Error('useAuth must be used inside AuthProvider');
  return authContext;
}
