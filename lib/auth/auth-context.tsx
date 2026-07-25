"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";

/**
 * Mock authentication for the MVP — there is no backend yet.
 *
 * The session lives in localStorage and only carries a display name and
 * email; credentials are never stored or verified. This gates the UI
 * only: locked model content is still delivered to the browser. When the
 * real API arrives, replace signIn/signUp with calls to it and move the
 * gating to the server.
 */

const STORAGE_KEY = "qp.auth";

export interface AuthUser {
  name: string;
  email: string;
}

type AuthStatus = "loading" | "authenticated" | "anonymous";

interface AuthContextValue {
  user: AuthUser | null;
  status: AuthStatus;
  signIn: (input: { email: string }) => Promise<void>;
  signUp: (input: { name: string; email: string }) => Promise<void>;
  signOut: () => void;
}

/* --- localStorage as an external store ------------------------------- */

const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Writes from other tabs
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Raw string keeps snapshot identity stable between renders. */
function getSnapshot() {
  return window.localStorage.getItem(STORAGE_KEY);
}

const getServerSnapshot = () => null;

/** False during SSR and hydration, true afterwards. */
const subscribeToNothing = () => () => {};
const alwaysTrue = () => true;
const alwaysFalse = () => false;

function parseUser(raw: string | null): AuthUser | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as AuthUser;
    return parsed?.email ? parsed : null;
  } catch {
    return null;
  }
}

function nameFromEmail(email: string) {
  const local = email.split("@")[0] ?? email;
  return local.charAt(0).toUpperCase() + local.slice(1);
}

/* --- Provider -------------------------------------------------------- */

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    alwaysTrue,
    alwaysFalse
  );

  const user = useMemo(() => parseUser(raw), [raw]);
  const status: AuthStatus = !hydrated
    ? "loading"
    : user
      ? "authenticated"
      : "anonymous";

  const persist = useCallback((next: AuthUser) => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    emitChange();
  }, []);

  const signIn = useCallback(
    async ({ email }: { email: string }) => {
      // Simulated round-trip so the form's pending state is visible
      await new Promise((r) => setTimeout(r, 600));
      persist({ name: nameFromEmail(email), email });
    },
    [persist]
  );

  const signUp = useCallback(
    async ({ name, email }: { name: string; email: string }) => {
      await new Promise((r) => setTimeout(r, 600));
      persist({ name, email });
    },
    [persist]
  );

  const signOut = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    emitChange();
  }, []);

  const value = useMemo(
    () => ({ user, status, signIn, signUp, signOut }),
    [user, status, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
