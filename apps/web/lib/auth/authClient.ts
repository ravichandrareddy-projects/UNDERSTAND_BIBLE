'use client';

export type AuthSyncMode = 'cloud-supabase' | 'local-session';

export interface UserProfileSession {
  id: string;
  name: string;
  email: string;
  provider: 'email' | 'browser-handoff';
  syncMode: AuthSyncMode;
  emailVerified?: boolean | undefined;
  accessToken?: string | undefined;
  signedInAt: string;
}

export interface PendingSignupOtp {
  name: string;
  email: string;
  password: string;
  code: string;
  expiresAt: number;
  attemptsRemaining: number;
  mode: 'cloud-supabase' | 'local-preview';
}

const AUTH_STORAGE_KEY = 'understand_bible_auth_session_v1';
export const AUTH_CHANGE_EVENT = 'ub-auth-change';
export const OTP_LENGTH = 6;
export const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
export const OTP_MAX_ATTEMPTS = 5;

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

export function generateNumericOtp(length = OTP_LENGTH): string {
  const digits: string[] = [];
  if (
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.getRandomValues === 'function'
  ) {
    const buf = new Uint32Array(length);
    globalThis.crypto.getRandomValues(buf);
    for (let i = 0; i < length; i++) {
      digits.push(String((buf[i] ?? 0) % 10));
    }
    return digits.join('');
  }
  for (let i = 0; i < length; i++) {
    digits.push(String(Math.floor(Math.random() * 10)));
  }
  return digits.join('');
}

export async function requestSignupOtp(params: {
  name: string;
  email: string;
  password: string;
}): Promise<{
  ok: boolean;
  pending?: PendingSignupOtp;
  devPreviewCode?: string;
  message: string;
}> {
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
      const res = await fetch(`${supabaseUrl}/auth/v1/signup`, {
        method: 'POST',
        headers: {
          apikey: supabaseKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password: params.password,
          data: { full_name: displayName },
        }),
      });
      const json = (await res.json()) as {
        error_description?: string;
        msg?: string;
      };
      if (!res.ok) {
        return {
          ok: false,
          message:
            json.error_description ||
            json.msg ||
            'Could not send verification code.',
        };
      }
      return {
        ok: true,
        pending: {
          name: displayName,
          email,
          password: params.password,
          code: '',
          expiresAt: Date.now() + OTP_TTL_MS,
          attemptsRemaining: OTP_MAX_ATTEMPTS,
          mode: 'cloud-supabase',
        },
        message: `We sent a 6-digit verification code to ${email}.`,
      };
    } catch {
      return {
        ok: false,
        message: 'Network error while sending verification code.',
      };
    }
  }

  // Honest Local Preview OTP when no cloud auth provider is attached yet
  const code = generateNumericOtp(OTP_LENGTH);
  return {
    ok: true,
    pending: {
      name: displayName,
      email,
      password: params.password,
      code,
      expiresAt: Date.now() + OTP_TTL_MS,
      attemptsRemaining: OTP_MAX_ATTEMPTS,
      mode: 'local-preview',
    },
    devPreviewCode: code,
    message:
      'Local preview mode: enter the 6-digit verification code shown below to finish creating your account.',
  };
}

export async function resendSignupOtp(pending: PendingSignupOtp): Promise<{
  ok: boolean;
  pending: PendingSignupOtp;
  devPreviewCode?: string;
  message: string;
}> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (pending.mode === 'cloud-supabase' && supabaseUrl && supabaseKey) {
    try {
      const res = await fetch(`${supabaseUrl}/auth/v1/resend`, {
        method: 'POST',
        headers: {
          apikey: supabaseKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type: 'signup', email: pending.email }),
      });
      if (!res.ok) {
        return {
          ok: false,
          pending,
          message: 'Unable to resend verification code right now.',
        };
      }
      return {
        ok: true,
        pending: {
          ...pending,
          expiresAt: Date.now() + OTP_TTL_MS,
          attemptsRemaining: OTP_MAX_ATTEMPTS,
        },
        message: `A new verification code was sent to ${pending.email}.`,
      };
    } catch {
      return {
        ok: false,
        pending,
        message: 'Network error while resending verification code.',
      };
    }
  }

  const nextCode = generateNumericOtp(OTP_LENGTH);
  return {
    ok: true,
    pending: {
      ...pending,
      code: nextCode,
      expiresAt: Date.now() + OTP_TTL_MS,
      attemptsRemaining: OTP_MAX_ATTEMPTS,
    },
    devPreviewCode: nextCode,
    message: 'Generated a fresh 6-digit local preview verification code.',
  };
}

export async function verifySignupOtp(params: {
  pending: PendingSignupOtp;
  code: string;
}): Promise<{
  ok: boolean;
  session?: UserProfileSession;
  pending?: PendingSignupOtp;
  message: string;
}> {
  const cleaned = params.code.replace(/\D/g, '').trim();
  if (cleaned.length !== OTP_LENGTH) {
    return {
      ok: false,
      pending: params.pending,
      message: `Enter the ${OTP_LENGTH}-digit verification code.`,
    };
  }

  if (Date.now() > params.pending.expiresAt) {
    return {
      ok: false,
      pending: params.pending,
      message: 'This verification code has expired. Tap Resend Code.',
    };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (params.pending.mode === 'cloud-supabase' && supabaseUrl && supabaseKey) {
    try {
      const res = await fetch(`${supabaseUrl}/auth/v1/verify`, {
        method: 'POST',
        headers: {
          apikey: supabaseKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'signup',
          email: params.pending.email,
          token: cleaned,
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
          pending: {
            ...params.pending,
            attemptsRemaining: Math.max(
              0,
              params.pending.attemptsRemaining - 1,
            ),
          },
          message:
            json.error_description || json.msg || 'Invalid verification code.',
        };
      }
      const session: UserProfileSession = {
        id: json.user?.id || `cloud-${Date.now()}`,
        name: json.user?.user_metadata?.full_name || params.pending.name,
        email: json.user?.email || params.pending.email,
        provider: 'email',
        syncMode: 'cloud-supabase',
        emailVerified: true,
        accessToken: json.access_token,
        signedInAt: new Date().toISOString(),
      };
      saveAuthSession(session);
      return {
        ok: true,
        session,
        message: 'Email verified! Your Understand Bible account is ready.',
      };
    } catch {
      return {
        ok: false,
        pending: params.pending,
        message: 'Network error while verifying code.',
      };
    }
  }

  if (params.pending.attemptsRemaining <= 0) {
    return {
      ok: false,
      pending: params.pending,
      message: 'Too many invalid attempts. Please resend a new code.',
    };
  }

  if (cleaned !== params.pending.code) {
    const remaining = params.pending.attemptsRemaining - 1;
    return {
      ok: false,
      pending: { ...params.pending, attemptsRemaining: remaining },
      message: `Incorrect code. ${remaining} ${remaining === 1 ? 'attempt' : 'attempts'} remaining.`,
    };
  }

  const session: UserProfileSession = {
    id: `local-${Date.now()}`,
    name: params.pending.name,
    email: params.pending.email,
    provider: 'email',
    syncMode: 'local-session',
    emailVerified: true,
    accessToken: `ub_sess_${Math.random().toString(36).slice(2, 12)}`,
    signedInAt: new Date().toISOString(),
  };
  saveAuthSession(session);
  return {
    ok: true,
    session,
    message:
      'Email OTP verified locally! Account profile created (ready for Supabase Cloud Sync).',
  };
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
        emailVerified: true,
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
    emailVerified: false,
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
