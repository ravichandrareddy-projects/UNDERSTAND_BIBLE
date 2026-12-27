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
import styles from './FloatingVoiceFab.module.css';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult:
    | ((event: {
        results: { [key: number]: { [key: number]: { transcript: string } } };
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
  const [isListening, setIsListening] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [status, setStatus] = useState<string>(
    'Say e.g. "John 4:4", "Psalm 23", or "Genesis 1:1"',
  );
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const clearHideTimer = () => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearHideTimer();
      recognitionRef.current?.stop();
    };
  }, []);

  const handleCommand = useCallback(
    (rawText: string) => {
      const action = parseVoiceScriptureCommand(rawText);
      if (action.type === 'navigate') {
        setStatus(
          `Opening ${action.bookName} ${action.chapter}:${action.verse}...`,
        );
        clearHideTimer();
        hideTimerRef.current = window.setTimeout(() => {
          setIsPanelOpen(false);
          router.push(
            `/read?book=${encodeURIComponent(action.bookId)}&chapter=${action.chapter}&verse=${action.verse}`,
          );
        }, 500);
        return;
      }

      if (action.type === 'next_chapter' || action.type === 'prev_chapter') {
        setStatus('Open the Bible Reader to jump next/previous chapter.');
        return;
      }

      setStatus(
        `Couldn't match "${rawText}". Try "John 4:4" or type it below.`,
      );
    },
    [router],
  );

  const startListening = useCallback(() => {
    if (typeof window === 'undefined') return;
    clearHideTimer();

    const speechWindow = window as unknown as WindowWithSpeech;
    const SpeechRecognition =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    setIsPanelOpen(true);

    if (!SpeechRecognition) {
      setIsListening(false);
      setStatus(
        'Voice mic is not available in this browser — type a verse below (e.g. John 4;4).',
      );
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setStatus('Stopped listening.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setTranscript('');
        setStatus('Listening... say e.g. "John 4:4"');
      };

      recognition.onresult = (event) => {
        const spoken = event.results[0]?.[0]?.transcript ?? '';
        setTranscript(spoken);
        setManualInput(spoken);
        handleCommand(spoken);
      };

      recognition.onerror = (ev) => {
        setIsListening(false);
        setStatus(
          ev?.error === 'not-allowed'
            ? 'Microphone permission blocked — allow mic or type a verse below.'
            : 'Could not capture audio. Tap mic again or type a verse below.',
        );
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setStatus('Microphone unavailable — type a verse below.');
    }
  }, [handleCommand, isListening]);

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
                recognitionRef.current?.stop();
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
              placeholder="e.g. John 4;4"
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
        onClick={startListening}
        aria-label={
          isListening
            ? 'Stop voice listening'
            : 'Speak a Bible verse (e.g. John 4:4)'
        }
        title='Voice Jump: Say "John 4:4" to open'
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
