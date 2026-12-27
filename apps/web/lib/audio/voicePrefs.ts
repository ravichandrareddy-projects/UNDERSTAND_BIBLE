'use client';

export type VoiceMicMode = 'tap' | 'always' | 'off';

export interface VoicePrefs {
  mode: VoiceMicMode;
  permissionGranted: boolean;
  lang: string;
}

export const VOICE_PREFS_STORAGE_KEY = 'understand_bible_voice_prefs_v1';
export const VOICE_PREFS_CHANGE_EVENT = 'ub-voice-prefs-change';
export const VOICE_NAVIGATE_EVENT = 'ub-voice-navigate';

export const DEFAULT_VOICE_PREFS: VoicePrefs = {
  mode: 'tap',
  permissionGranted: false,
  lang: 'en-US',
};

export function loadVoicePrefs(): VoicePrefs {
  if (typeof window === 'undefined') return DEFAULT_VOICE_PREFS;
  try {
    const raw = localStorage.getItem(VOICE_PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_VOICE_PREFS;
    const parsed = JSON.parse(raw) as Partial<VoicePrefs>;
    const mode: VoiceMicMode =
      parsed.mode === 'always' || parsed.mode === 'off' || parsed.mode === 'tap'
        ? parsed.mode
        : 'tap';
    return {
      mode,
      permissionGranted: Boolean(parsed.permissionGranted),
      lang:
        typeof parsed.lang === 'string' && parsed.lang.trim()
          ? parsed.lang
          : 'en-US',
    };
  } catch {
    return DEFAULT_VOICE_PREFS;
  }
}

export function saveVoicePrefs(next: Partial<VoicePrefs>): VoicePrefs {
  const merged: VoicePrefs = { ...loadVoicePrefs(), ...next };
  if (typeof window === 'undefined') return merged;
  try {
    localStorage.setItem(VOICE_PREFS_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new Event(VOICE_PREFS_CHANGE_EVENT));
  return merged;
}

/**
 * Requests microphone permission once and remembers the grant so users don't
 * get nagged with repeated setup dialogs.
 */
export async function requestMicPermissionOnce(): Promise<{
  granted: boolean;
  message: string;
}> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices?.getUserMedia
  ) {
    return {
      granted: false,
      message:
        'Microphone API is unavailable in this browser. Try Chrome or Edge.',
    };
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // Immediately stop tracks — Web Speech API handles live capture cleanly afterwards
    for (const track of stream.getTracks()) {
      track.stop();
    }
    saveVoicePrefs({ permissionGranted: true });
    return {
      granted: true,
      message:
        'Microphone enabled! You will not be asked again until you change it in Settings.',
    };
  } catch {
    saveVoicePrefs({ permissionGranted: false });
    return {
      granted: false,
      message:
        'Microphone permission denied. Allow mic access in browser site settings to use voice jump.',
    };
  }
}
