'use client';

export type RuntimePlatform = 'tauri-desktop' | 'tauri-mobile' | 'web';

interface TauriInternals {
  invoke?: (cmd: string, args?: Record<string, unknown>) => Promise<unknown>;
}

declare global {
  interface Window {
    __TAURI_INTERNALS__?: TauriInternals;
  }
}

export function detectRuntimePlatform(): RuntimePlatform {
  if (typeof window === 'undefined') return 'web';
  if (window.__TAURI_INTERNALS__?.invoke) {
    const ua = navigator.userAgent.toLowerCase();
    if (
      ua.includes('android') ||
      ua.includes('iphone') ||
      ua.includes('ipad')
    ) {
      return 'tauri-mobile';
    }
    return 'tauri-desktop';
  }
  return 'web';
}

export function isTauriNative(): boolean {
  return detectRuntimePlatform() !== 'web';
}

/**
 * Sets OS wallpaper natively when running inside Tauri Desktop (Windows/macOS/Linux),
 * or gracefully returns false so Web triggers standard PNG download.
 */
export async function setOsWallpaperViaTauri(
  pngDataUrl: string,
  filename: string,
): Promise<{ applied: boolean; message: string }> {
  if (typeof window === 'undefined' || !window.__TAURI_INTERNALS__?.invoke) {
    return {
      applied: false,
      message:
        'Web browser mode: PNG image downloaded cleanly for manual or mobile lock-screen setup.',
    };
  }

  try {
    const res = await window.__TAURI_INTERNALS__.invoke(
      'set_desktop_wallpaper',
      {
        pngDataUrl,
        filename,
      },
    );
    return {
      applied: true,
      message:
        typeof res === 'string'
          ? res
          : 'Applied directly to OS desktop wallpaper!',
    };
  } catch (err) {
    return {
      applied: false,
      message:
        err instanceof Error
          ? err.message
          : 'Unable to apply OS wallpaper via desktop bridge.',
    };
  }
}

/**
 * Opens or focuses the always-accessible translucent desktop widget window in Tauri.
 */
export async function toggleDesktopWidgetViaTauri(): Promise<boolean> {
  if (typeof window === 'undefined' || !window.__TAURI_INTERNALS__?.invoke) {
    return false;
  }
  try {
    await window.__TAURI_INTERNALS__.invoke('toggle_widget_window');
    return true;
  } catch {
    return false;
  }
}

export async function startDesktopBrowserLoginViaTauri(
  webOrigin: string,
  locale: string,
): Promise<{
  launched: boolean;
  message: string;
  session?: { email: string; name: string; token: string };
}> {
  if (typeof window === 'undefined' || !window.__TAURI_INTERNALS__?.invoke) {
    return {
      launched: false,
      message: 'Not running inside Tauri Desktop shell.',
    };
  }
  try {
    const res = (await window.__TAURI_INTERNALS__.invoke(
      'start_desktop_browser_login',
      {
        webOrigin,
        locale,
      },
    )) as string;
    const parsed = JSON.parse(res) as {
      email?: string;
      name?: string;
      token?: string;
    };
    if (parsed.email && parsed.token) {
      return {
        launched: true,
        message: 'Signed in via system browser handoff.',
        session: {
          email: parsed.email,
          name: parsed.name || parsed.email,
          token: parsed.token,
        },
      };
    }
    return {
      launched: false,
      message: 'Browser login did not return a session.',
    };
  } catch (err) {
    return {
      launched: false,
      message:
        err instanceof Error
          ? err.message
          : 'Desktop browser login cancelled or timed out.',
    };
  }
}
