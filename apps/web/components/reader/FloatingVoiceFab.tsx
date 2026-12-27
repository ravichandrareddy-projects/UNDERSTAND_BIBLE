'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { useRouter } from '../../i18n/navigation';
import { parseVoiceScriptureCommand } from '../../lib/audio/voiceRefParser';
import {
  DEFAULT_VOICE_PREFS,
  loadVoicePrefs,
  saveVoicePrefs,
  VOICE_NAVIGATE_EVENT,
  VOICE_PREFS_CHANGE_EVENT,
  type VoicePrefs,
} from '../../lib/audio/voicePrefs';
import styles from './FloatingVoiceFab.module.css';

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult:
    | ((event: {
        resultIndex?: number;
        results: ArrayLike<{
          isFinal?: boolean;
          [key: number]: { transcript: string };
        }>;
      }) => void)
    | null;
  onerror: ((event?: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface WindowWithSpeech extends Window {
  SpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
}

interface FloatingVoiceFabProps {
  /** Raises bottom offset on /read so the mic sits neatly on top of the UNDERSTAND button */
  aboveUnderstandDock?: boolean;
}

export function FloatingVoiceFab({
  aboveUnderstandDock = false,
}: FloatingVoiceFabProps) {
  const router = useRouter();
  const [voicePrefs, setVoicePrefs] = useState<VoicePrefs>(DEFAULT_VOICE_PREFS);
  const [isListening, setIsListening] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [status, setStatus] = useState<string>(
    'Say e.g. "John 316", "John 4:4", or "Psalm 23"',
  );

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const restartTimerRef = useRef<number | null>(null);
  const wantAlwaysListenRef = useRef(false);
  const manualStopRef = useRef(false);
  const lastHandledRef = useRef<{ text: string; at: number }>({
    text: '',
    at: 0,
  });

  const clearTimers = () => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  };

  // Sync saved one-time voice preferences across pages and from Settings
  useEffect(() => {
    const sync = () => {
      const prefs = loadVoicePrefs();
      setVoicePrefs(prefs);
      wantAlwaysListenRef.current =
        prefs.mode === 'always' && prefs.permissionGranted;
    };
    sync();
    window.addEventListener(VOICE_PREFS_CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener(VOICE_PREFS_CHANGE_EVENT, sync);
    };
  }, []);

  const handleCommand = useCallback(
    (rawText: string) => {
      const now = Date.now();
      const key = rawText.trim().toLowerCase();
      if (
        !key ||
        (lastHandledRef.current.text === key &&
          now - lastHandledRef.current.at < 1200)
      ) {
        return;
      }

      const action = parseVoiceScriptureCommand(rawText);
      if (action.type === 'navigate') {
        lastHandledRef.current = { text: key, at: now };
        const label = `${action.bookName} ${action.chapter}:${action.verse}`;
        setStatus(`Opening ${label}...`);
        setIsPanelOpen(true);

        const targetUrl = `/read?book=${encodeURIComponent(action.bookId)}&chapter=${action.chapter}&verse=${action.verse}`;
        if (aboveUnderstandDock) {
          // Live instant jump while already inside /read (bypasses static mount-only URL read)
          window.dispatchEvent(
            new CustomEvent(VOICE_NAVIGATE_EVENT, { detail: action }),
          );
          try {
            window.history.replaceState(null, '', targetUrl);
          } catch {
            // Ignore history restrictions
          }
        } else {
          router.push(targetUrl);
        }

        if (hideTimerRef.current !== null) {
          window.clearTimeout(hideTimerRef.current);
        }
        hideTimerRef.current = window.setTimeout(() => {
          if (!wantAlwaysListenRef.current) {
            setIsPanelOpen(false);
          }
        }, 1600);
        return;
      }

      if (action.type === 'next_chapter' || action.type === 'prev_chapter') {
        setStatus('Say a verse like "John 316" or "Psalm 23".');
        return;
      }

      setStatus(
        `Couldn't match "${rawText}". Try saying "John 316" or "John 4:4".`,
      );
      if (!wantAlwaysListenRef.current) {
        setIsPanelOpen(true);
      }
    },
    [aboveUnderstandDock, router],
  );

  const launchRecognition = useCallback(
    (continuousMode: boolean) => {
      if (typeof window === 'undefined') return;
      const speechWindow = window as unknown as WindowWithSpeech;
      const SpeechRecognition =
        speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setIsListening(false);
        setIsPanelOpen(true);
        setStatus(
          'Voice mic is not available in this browser — type a verse below (e.g. John 316).',
        );
        return;
      }

      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors
      }

      try {
        manualStopRef.current = false;
        const recognition = new SpeechRecognition();
        const prefs = loadVoicePrefs();
        recognition.lang = prefs.lang || 'en-US';
        recognition.continuous = continuousMode;
        recognition.interimResults = false;
        recognition.maxAlternatives = 3;

        recognition.onstart = () => {
          setIsListening(true);
          saveVoicePrefs({ permissionGranted: true });
          setStatus(
            continuousMode
              ? 'Always listening... say e.g. "John 316"'
              : 'Listening... say e.g. "John 316"',
          );
        };

        recognition.onresult = (event) => {
          const startIdx = event.resultIndex ?? 0;
          const resultObj = event.results[startIdx] ?? event.results[0];
          const spoken = resultObj?.[0]?.transcript ?? '';
          if (!spoken.trim()) return;

          // Check alternatives if the primary transcript doesn't match a verse
          let chosen = spoken;
          if (parseVoiceScriptureCommand(spoken).type === 'unknown') {
            for (let a = 1; a < 3; a += 1) {
              const alt = resultObj?.[a]?.transcript;
              if (alt && parseVoiceScriptureCommand(alt).type === 'navigate') {
                chosen = alt;
                break;
              }
            }
          }

          setTranscript(chosen);
          setManualInput(chosen);
          handleCommand(chosen);
        };

        recognition.onerror = (ev) => {
          setIsListening(false);
          if (
            ev?.error === 'not-allowed' ||
            ev?.error === 'service-not-allowed'
          ) {
            wantAlwaysListenRef.current = false;
            saveVoicePrefs({ permissionGranted: false, mode: 'tap' });
            setIsPanelOpen(true);
            setStatus(
              'Microphone blocked — enable it once in Settings or browser site settings.',
            );
            return;
          }
          if (ev?.error === 'no-speech' && wantAlwaysListenRef.current) {
            return;
          }
          if (!wantAlwaysListenRef.current) {
            setStatus('Tap mic again or type a verse like "John 316".');
          }
        };

        recognition.onend = () => {
          setIsListening(false);
          if (wantAlwaysListenRef.current && !manualStopRef.current) {
            restartTimerRef.current = window.setTimeout(() => {
              if (wantAlwaysListenRef.current && !manualStopRef.current) {
                launchRecognition(true);
              }
            }, 350);
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch {
        setIsListening(false);
        setIsPanelOpen(true);
        setStatus('Microphone unavailable — type a verse below.');
      }
    },
    [handleCommand],
  );

  // Auto-start hands-free listening if user enabled "Always Listening" in Settings
  useEffect(() => {
    if (voicePrefs.mode === 'always' && voicePrefs.permissionGranted) {
      wantAlwaysListenRef.current = true;
      launchRecognition(true);
    } else {
      wantAlwaysListenRef.current = false;
      manualStopRef.current = true;
      if (restartTimerRef.current !== null) {
        window.clearTimeout(restartTimerRef.current);
        restartTimerRef.current = null;
      }
      if (isListening && voicePrefs.mode === 'off') {
        try {
          recognitionRef.current?.stop();
        } catch {
          // Ignore
        }
      }
    }
    return () => {
      clearTimers();
      manualStopRef.current = true;
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
    };
    // Intentionally react only to saved voice mode / permission changes
  }, [voicePrefs.mode, voicePrefs.permissionGranted]);

  const handleMicClick = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }

    if (voicePrefs.mode === 'off') {
      setIsPanelOpen(true);
      setStatus(
        'Voice mic is turned Off in Settings. Enable Tap to Speak or Always Listening in Settings.',
      );
      return;
    }

    if (isListening) {
      manualStopRef.current = true;
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
      setIsListening(false);
      setStatus('Paused listening.');
      return;
    }

    // Only open the info/input popup on first-time setup; after 1-time grant, listen silently & smoothly
    if (!voicePrefs.permissionGranted) {
      setIsPanelOpen(true);
    }
    launchRecognition(voicePrefs.mode === 'always');
  }, [
    isListening,
    launchRecognition,
    voicePrefs.mode,
    voicePrefs.permissionGranted,
  ]);

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = manualInput.trim();
    if (!cleaned) return;
    setTranscript(cleaned);
    handleCommand(cleaned);
  };

  const handleToggleAudioBible = useCallback(() => {
    if (aboveUnderstandDock) {
      window.dispatchEvent(new Event('ub-toggle-audio-bible'));
      return;
    }
    router.push('/read?audio=1');
  }, [aboveUnderstandDock, router]);

  return (
    <div
      className={`${styles.fabAnchor} ${aboveUnderstandDock ? styles.aboveUnderstand : ''}`}
      data-testid="global-voice-fab"
    >
      {isPanelOpen && (
        <div
          className={styles.popupCard}
          role="dialog"
          aria-label="Voice Bible Jump"
        >
          <div className={styles.popupHeader}>
            <span className={styles.popupTitle}>
              {isListening ? '● Listening...' : 'Voice Bible Jump'}
            </span>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={() => {
                manualStopRef.current = true;
                try {
                  recognitionRef.current?.stop();
                } catch {
                  // Ignore
                }
                setIsListening(false);
                setIsPanelOpen(false);
              }}
              aria-label="Close voice popup"
            >
              ✕
            </button>
          </div>

          {transcript && (
            <div className={styles.transcript}>“{transcript}”</div>
          )}
          <div className={styles.statusText}>{status}</div>

          <form className={styles.manualForm} onSubmit={handleManualSubmit}>
            <input
              type="text"
              className={styles.manualInput}
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="e.g. John 316 or John 4:4"
              aria-label="Type a Bible reference"
              data-testid="global-voice-input"
            />
            <button type="submit" className={styles.goBtn}>
              Go
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className={styles.audioFab}
        onClick={handleToggleAudioBible}
        aria-label="Open Audio Bible"
        title="Audio Bible (Headphones)"
        data-testid="global-audio-bible-btn"
      >
        <svg
          viewBox="0 0 24 24"
          width="21"
          height="21"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
          <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
        </svg>
      </button>

      <button
        type="button"
        className={`${styles.micFab} ${isListening ? styles.micFabListening : ''}`}
        onClick={handleMicClick}
        aria-label={
          isListening
            ? 'Stop voice listening'
            : 'Speak a Bible verse (e.g. John 316)'
        }
        title={
          voicePrefs.mode === 'always'
            ? 'Always Listening ON (change in Settings)'
            : 'Voice Jump: Say "John 316" or "John 4:4"'
        }
        data-testid="global-voice-mic-btn"
      >
        {isListening && (
          <>
            <span className={styles.pulseRing} aria-hidden="true" />
            <span
              className={`${styles.pulseRing} ${styles.pulseRingDelay}`}
              aria-hidden="true"
            />
          </>
        )}
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          <line x1="12" y1="19" x2="12" y2="22" />
          <line x1="8" y1="22" x2="16" y2="22" />
        </svg>
      </button>
    </div>
  );
}
