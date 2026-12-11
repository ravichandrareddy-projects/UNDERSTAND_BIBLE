'use client';

export type AuthSyncMode = 'cloud-supabase' | 'local-session';

export interface UserProfileSession {
  id: string;
  name: string;
  email: string;
  provider: 'email' | 'browser-handoff';
  syncMode: AuthSyncMode;
  accessToken?: string | undefined;
  signedInAt: string;
}

const AUTH_STORAGE_KEY = 'understand_bible_auth_session_v1';
export const AUTH_CHANGE_EVENT = 'ub-auth-change';

export function isCloudSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function loadAuthSession(): UserProfileSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserProfileSession>;
    if (!parsed.email || !parsed.id) return null;
    return parsed as UserProfileSession;
  } catch {
    return null;
  }
}

export function saveAuthSession(session: UserProfileSession | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (session) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function isSafeDesktopLoopbackUrl(candidate: string | null): boolean {
  if (!candidate) return false;
  try {
    const u = new URL(candidate);
    return (
      u.protocol === 'http:' &&
      (u.hostname === '127.0.0.1' || u.hostname === 'localhost') &&
      u.pathname === '/auth-callback'
    );
  } catch {
    return false;
  }
}

export async function signInWithCredentials(params: {
  email: string;
  password: string;
  name?: string;
  mode: 'signin' | 'signup';
}): Promise<{ ok: boolean; session?: UserProfileSession; message: string }> {
  const email = params.email.trim().toLowerCase();
  const displayName = (params.name || email.split('@')[0] || 'Reader').trim();

  if (!email || !email.includes('@')) {
    return { ok: false, message: 'Enter a valid email address.' };
  }
  if (!params.password || params.password.length < 6) {
    return {
      ok: false,
      message: 'Password must be at least 6 characters.',
    };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseKey) {
    try {
      const endpoint =
        params.mode === 'signup'
          ? `${supabaseUrl}/auth/v1/signup`
          : `${supabaseUrl}/auth/v1/token?grant_type=password`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          apikey: supabaseKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password: params.password,
          data:
            params.mode === 'signup' ? { full_name: displayName } : undefined,
        }),
      });
      const json = (await res.json()) as {
        access_token?: string;
        user?: {
          id?: string;
          email?: string;
          user_metadata?: { full_name?: string };
        };
        error_description?: string;
        msg?: string;
      };
      if (!res.ok) {
        return {
          ok: false,
          message:
            json.error_description ||
            json.msg ||
            'Cloud authentication failed.',
        };
      }
      const session: UserProfileSession = {
        id: json.user?.id || `cloud-${Date.now()}`,
        name: json.user?.user_metadata?.full_name || displayName,
        email: json.user?.email || email,
        provider: 'email',
        syncMode: 'cloud-supabase',
        accessToken: json.access_token,
        signedInAt: new Date().toISOString(),
      };
      saveAuthSession(session);
      return {
        ok: true,
        session,
        message: 'Signed in & connected to Understand Bible Cloud.',
      };
    } catch {
      return {
        ok: false,
        message: 'Network error while reaching cloud auth server.',
      };
    }
  }

  // Local profile fallback when cloud Supabase environment variables are not yet attached
  const session: UserProfileSession = {
    id: `local-${Date.now()}`,
    name: displayName,
    email,
    provider: 'email',
    syncMode: 'local-session',
    accessToken: `ub_sess_${Math.random().toString(36).slice(2, 12)}`,
    signedInAt: new Date().toISOString(),
  };
  saveAuthSession(session);
  return {
    ok: true,
    session,
    message:
      params.mode === 'signup'
        ? 'Account profile created locally (ready for Supabase cloud sync when configured).'
        : 'Signed in to local profile (ready for Supabase cloud sync when configured).',
  };
}
