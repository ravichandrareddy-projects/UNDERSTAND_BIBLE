'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { VerseContent } from '../../data/bible/types';
import {
  VOICE_PROFILES,
  getEditionAudioRights,
} from '../../lib/audio/bibleAudioPolicy';
import {
  buildVerseSpeechText,
  resolveSpeechLang,
  type ReferenceAnnouncementMode,
} from '../../lib/audio/speakVerse';
import styles from './BibleAudioBar.module.css';

interface BibleAudioBarProps {
  isOpen: boolean;
  onClose: () => void;
  editionId: string;
  editionName: string;
  editionCode: string;
  editionLanguage: string;
  bookName: string;
  chapterNumber: number;
  verses: VerseContent[];
  activeVerseNumber: number;
  onActiveVerseChange: (verseNum: number) => void;
  onSwitchToAudioReadyEdition?: () => void;
}

export function BibleAudioBar({
  isOpen,
  onClose,
  editionId,
  editionName,
  editionCode,
  editionLanguage,
  bookName,
  chapterNumber,
  verses,
  activeVerseNumber,
  onActiveVerseChange,
  onSwitchToAudioReadyEdition,
}: BibleAudioBarProps) {
  const rights = useMemo(() => getEditionAudioRights(editionId), [editionId]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedProfileId, setSelectedProfileId] = useState(
    editionLanguage === 'ar' ? 'arabic-clear' : 'warm-narrator',
  );
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [sleepMinutes, setSleepMinutes] = useState<number>(0); // 0 = off, -1 = end of chapter
  const [refAnnouncementMode, setRefAnnouncementMode] =
    useState<ReferenceAnnouncementMode>('full');
  const [systemVoices, setSystemVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState<string>('');
  const playingIndexRef = useRef<number>(0);
  const isFirstUtteranceRef = useRef<boolean>(true);
  const timerRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  const selectedProfile = useMemo(
    () =>
      VOICE_PROFILES.find((p) => p.id === selectedProfileId) ||
      VOICE_PROFILES[0]!,
    [selectedProfileId],
  );

  // Discover native OS/Browser speech voices cleanly
  useEffect(() => {
    isMountedRef.current = true;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      const filtered = list.filter((v) =>
        v.lang.toLowerCase().startsWith(editionLanguage.toLowerCase()),
      );
      setSystemVoices(filtered.length > 0 ? filtered : list.slice(0, 8));
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      isMountedRef.current = false;
      window.speechSynthesis.cancel();
    };
  }, [editionLanguage]);

  // Sleep timer cleanup
  useEffect(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (!isPlaying || sleepMinutes <= 0) return;
    timerRef.current = window.setTimeout(() => {
      stopPlayback();
    }, sleepMinutes * 60_000);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [isPlaying, sleepMinutes]);

  // Stop speech cleanly when chapter changes or panel closes
  useEffect(() => {
    stopPlayback();
  }, [bookName, chapterNumber, editionId]);

  const stopPlayback = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  };

  const speakVerseAtIndex = (idx: number) => {
    if (
      !isMountedRef.current ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      !rights.canSynthesizeSpeech
    ) {
      return;
    }
    if (idx < 0 || idx >= verses.length) {
      stopPlayback();
      return;
    }

    const v = verses[idx]!;
    playingIndexRef.current = idx;
    onActiveVerseChange(v.verseNumber);

    // Sync verse visibly into viewport
    const el = document.getElementById(`verse-${v.verseNumber}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    window.speechSynthesis.cancel();
    const spokenText = buildVerseSpeechText({
      bookName,
      chapterNumber,
      verseNumber: v.verseNumber,
      verseText: v.text,
      mode: refAnnouncementMode,
      isFirstUtterance: isFirstUtteranceRef.current,
    });
    isFirstUtteranceRef.current = false;

    const utter = new SpeechSynthesisUtterance(spokenText);
    utter.rate = Math.min(
      2.0,
      Math.max(0.65, playbackSpeed * selectedProfile.rateMultiplier),
    );
    utter.pitch = selectedProfile.pitch;

    const chosenVoice = systemVoices.find(
      (sv) => sv.voiceURI === selectedVoiceUri,
    );
    if (chosenVoice) {
      utter.voice = chosenVoice;
      utter.lang = chosenVoice.lang;
    } else {
      utter.lang = resolveSpeechLang(editionLanguage);
    }

    // Lock screen MediaSession integration
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `${bookName} ${chapterNumber}:${v.verseNumber}`,
        artist: `${editionName} (${editionCode})`,
        album: `Understand Bible Audio · ${selectedProfile.label}`,
      });
      navigator.mediaSession.setActionHandler('pause', () => stopPlayback());
      navigator.mediaSession.setActionHandler('nexttrack', () => {
        speakVerseAtIndex(playingIndexRef.current + 1);
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => {
        speakVerseAtIndex(Math.max(0, playingIndexRef.current - 1));
      });
    }

    utter.onend = () => {
      if (!isMountedRef.current) return;
      if (idx + 1 < verses.length) {
        speakVerseAtIndex(idx + 1);
      } else {
        setIsPlaying(false);
      }
    };

    utter.onerror = () => {
      setIsPlaying(false);
    };

    setIsPlaying(true);
    window.speechSynthesis.speak(utter);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }
    isFirstUtteranceRef.current = true;
    const startIdx = Math.max(
      0,
      verses.findIndex((v) => v.verseNumber >= activeVerseNumber),
    );
    speakVerseAtIndex(startIdx);
  };

  if (!isOpen) return null;

  return (
    <section
      className={styles.audioBar}
      aria-label="Audio Bible Player"
      data-testid="bible-audio-bar"
    >
      <div className={styles.topRow}>
        <div className={styles.titleBlock}>
          <span className={styles.audioBadge}>
            🎧 Audio Bible · {editionCode}
          </span>
          <strong className={styles.nowPlaying}>
            {bookName} {chapterNumber}:{activeVerseNumber}
          </strong>
        </div>

        <div className={styles.controlsRow}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() =>
              speakVerseAtIndex(Math.max(0, playingIndexRef.current - 1))
            }
            disabled={!rights.canSynthesizeSpeech}
            title="Previous verse"
            aria-label="Previous verse"
          >
            ⏮
          </button>
          <button
            type="button"
            className={styles.playBtn}
            onClick={handleTogglePlay}
            disabled={!rights.canSynthesizeSpeech || verses.length === 0}
            aria-label={
              isPlaying ? 'Pause audio reading' : 'Play audio reading'
            }
          >
            {isPlaying ? '⏸ Pause' : '▶ Listen'}
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() =>
              speakVerseAtIndex(
                Math.min(verses.length - 1, playingIndexRef.current + 1),
              )
            }
            disabled={!rights.canSynthesizeSpeech}
            title="Next verse"
            aria-label="Next verse"
          >
            ⏭
          </button>

          <button
            type="button"
            className={styles.closeBtn}
            onClick={() => {
              stopPlayback();
              onClose();
            }}
            aria-label="Close Audio Player"
          >
            ✕
          </button>
        </div>
      </div>

      {rights.canSynthesizeSpeech ? (
        <div className={styles.optionsRow}>
          <label className={styles.selectLabel}>
            <span>Voice Style</span>
            <select
              value={selectedProfileId}
              onChange={(e) => setSelectedProfileId(e.target.value)}
              className={styles.selectInput}
            >
              {VOICE_PROFILES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} — {p.description}
                </option>
              ))}
            </select>
          </label>

          {systemVoices.length > 0 && (
            <label className={styles.selectLabel}>
              <span>OS / System Voice</span>
              <select
                value={selectedVoiceUri}
                onChange={(e) => setSelectedVoiceUri(e.target.value)}
                className={styles.selectInput}
              >
                <option value="">
                  Default System Voice ({editionLanguage})
                </option>
                {systemVoices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className={styles.selectLabel}>
            <span>Speed</span>
            <select
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
              className={styles.selectInput}
            >
              {[0.75, 0.9, 1.0, 1.15, 1.25, 1.5, 1.75].map((sp) => (
                <option key={sp} value={sp}>
                  {sp}x
                </option>
              ))}
            </select>
          </label>

          <label className={styles.selectLabel}>
            <span>Read Reference</span>
            <select
              value={refAnnouncementMode}
              onChange={(e) =>
                setRefAnnouncementMode(
                  e.target.value as ReferenceAnnouncementMode,
                )
              }
              className={styles.selectInput}
              aria-label="Announce book, chapter, and verse"
            >
              <option value="full">Book, Chapter &amp; Verse</option>
              <option value="chapter-then-verse">
                Book &amp; Chapter + Verse #
              </option>
              <option value="none">Verse Text Only</option>
            </select>
          </label>

          <label className={styles.selectLabel}>
            <span>Sleep Timer</span>
            <select
              value={sleepMinutes}
              onChange={(e) => setSleepMinutes(Number(e.target.value))}
              className={styles.selectInput}
            >
              <option value={0}>Off (Full Chapter)</option>
              <option value={10}>10 minutes</option>
              <option value={20}>20 minutes</option>
              <option value={30}>30 minutes</option>
            </select>
          </label>
        </div>
      ) : (
        <div className={styles.rightsHoldBox}>
          <div>
            <strong>G-LIC-1 Audio Rights Notice:</strong> {rights.notice}
            {rights.recordedSourceLabel && (
              <div style={{ marginTop: '4px', opacity: 0.9 }}>
                Partner Audio Source: {rights.recordedSourceLabel}
              </div>
            )}
          </div>
          {onSwitchToAudioReadyEdition && (
            <button
              type="button"
              className={styles.switchBtn}
              onClick={onSwitchToAudioReadyEdition}
            >
              Listen with Berean Standard Bible (PD) →
            </button>
          )}
        </div>
      )}
    </section>
  );
}
