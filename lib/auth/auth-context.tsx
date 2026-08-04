"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

import { ApiError, apiFetch, apiPost, usingBackend } from "@/lib/api/fetcher";

/**
 * Authentication.
 *
 * Two modes, chosen by whether the site is wired to a backend:
 *
 * - **API mode** (NEXT_PUBLIC_API_BASE_URL set): real accounts. The
 *   session lives in httpOnly cookies the browser never exposes to
 *   scripts, so there is nothing to read here — the current user comes
 *   from `GET /auth/me`.
 * - **Offline mode** (no base URL): the previous localStorage stand-in,
 *   kept so the site can still be demonstrated without running the
 *   backend. Nothing is verified in this mode.
 */

const STORAGE_KEY = "qp.auth";

export interface AuthUser {
  name: string;
  email: string;
}

type AuthStatus = "loading" | "authenticated" | "anonymous";

interface SignUpInput {
  name: string;
  email: string;
  password: string;
  locale: string;
  consent: true;
}

interface AuthContextValue {
  user: AuthUser | null;
  status: AuthStatus;
  /** True when accounts are real; false in the offline stand-in. */
  backed: boolean;
  signIn: (input: { email: string; password: string }) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  signOut: () => void | Promise<void>;
}

interface ApiUser {
  user: { id: string; email: string; name: string; locale: string };
}

const AuthContext = createContext<AuthContextValue | null>(null);

/* --- Offline mode: localStorage as an external store ------------------ */

const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const getSnapshot = () => window.localStorage.getItem(STORAGE_KEY);
const getServerSnapshot = () => null;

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

/* --- Provider --------------------------------------------------------- */

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return usingBackend ? (
    <ApiAuthProvider>{children}</ApiAuthProvider>
  ) : (
    <OfflineAuthProvider>{children}</OfflineAuthProvider>
  );
}

function ApiAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  // The session cookie is httpOnly, so the only way to know who is signed
  // in is to ask the server
  useEffect(() => {
    let cancelled = false;
    apiFetch<ApiUser>("/api/v1/auth/me")
      .then((data) => {
        if (cancelled) return;
        setUser({ name: data.user.name, email: data.user.email });
        setStatus("authenticated");
      })
      .catch(() => {
        if (!cancelled) setStatus("anonymous");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(
    async ({ email, password }: { email: string; password: string }) => {
      const data = await apiPost<ApiUser>("/api/v1/auth/login", {
        email,
        password,
      });
      setUser({ name: data.user.name, email: data.user.email });
      setStatus("authenticated");
    },
    []
  );

  const signUp = useCallback(async (input: SignUpInput) => {
    const data = await apiPost<ApiUser>("/api/v1/auth/register", input);
    setUser({ name: data.user.name, email: data.user.email });
    setStatus("authenticated");
  }, []);

  const signOut = useCallback(async () => {
    try {
      await apiPost("/api/v1/auth/logout");
    } catch {
      // Even if the call fails the local session must end
    }
    setUser(null);
    setStatus("anonymous");
  }, []);

  const value = useMemo(
    () => ({ user, status, backed: true, signIn, signUp, signOut }),
    [user, status, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function OfflineAuthProvider({ children }: { children: React.ReactNode }) {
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
    async ({ email }: { email: string; password: string }) => {
      await new Promise((r) => setTimeout(r, 400));
      persist({ name: nameFromEmail(email), email });
    },
    [persist]
  );

  const signUp = useCallback(
    async ({ name, email }: SignUpInput) => {
      await new Promise((r) => setTimeout(r, 400));
      persist({ name, email });
    },
    [persist]
  );

  const signOut = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    emitChange();
  }, []);

  const value = useMemo(
    () => ({ user, status, backed: false, signIn, signUp, signOut }),
    [user, status, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

/** Maps an API failure to a message key the forms already carry. */
export function authErrorKey(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return "invalidCredentials";
    if (error.status === 409) return "emailTaken";
    if (error.status === 429) return "rateLimited";
  }
  return "generic";
}
