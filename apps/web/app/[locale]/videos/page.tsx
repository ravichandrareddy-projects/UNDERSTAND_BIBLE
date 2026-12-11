'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import { CURATED_VIDEOS } from '../../../data/study/cultureHistoryQaVideos';
import styles from '../../../components/pages/pages.module.css';

export default function VideosPage() {
  const tStudy = useTranslations('studyPages');
  const [langFilter, setLangFilter] = useState<'all' | 'en' | 'te' | 'hi'>(
    'all',
  );
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [styleFilter, setStyleFilter] = useState<string>('all');

  const channelsList = useMemo(
    () => [
      'all',
      ...Array.from(new Set(CURATED_VIDEOS.map((v) => v.channelName))),
    ],
    [],
  );

  const stylesList = useMemo(
    () => ['all', ...Array.from(new Set(CURATED_VIDEOS.map((v) => v.style)))],
    [],
  );

  const filtered = useMemo(
    () =>
      CURATED_VIDEOS.filter((v) => {
        if (langFilter !== 'all' && v.language !== langFilter) return false;
        if (channelFilter !== 'all' && v.channelName !== channelFilter)
          return false;
        if (styleFilter !== 'all' && v.style !== styleFilter) return false;
        return true;
      }),
    [langFilter, channelFilter, styleFilter],
  );

  return (
    <>
      <PageHeader
        title={tStudy('videosTitle')}
        subtitle={tStudy('videosSubtitle')}
      />
      <PageContent>
        <div className={styles.featurePanel} style={{ marginBottom: '20px' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              marginBottom: '10px',
            }}
          >
            {(
              [
                { id: 'all', label: 'All Languages' },
                { id: 'en', label: 'English' },
                { id: 'te', label: 'తెలుగు (Telugu)' },
                { id: 'hi', label: 'हिन्दी (Hindi)' },
              ] as const
            ).map((l) => (
              <button
                key={l.id}
                type="button"
                className={`${styles.tab} ${langFilter === l.id ? styles.tabActive : ''}`}
                onClick={() => setLangFilter(l.id)}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              marginBottom: '10px',
            }}
          >
            {channelsList.map((ch) => (
              <button
                key={ch}
                type="button"
                className={`${styles.tab} ${channelFilter === ch ? styles.tabActive : ''}`}
                onClick={() => setChannelFilter(ch)}
                data-testid={`video-channel-${ch === 'all' ? 'all' : ch.slice(0, 12)}`}
              >
                {ch === 'all' ? 'All Channels' : ch}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {stylesList.map((st) => (
              <button
                key={st}
                type="button"
                className={`${styles.tab} ${styleFilter === st ? styles.tabActive : ''}`}
                onClick={() => setStyleFilter(st)}
              >
                {st === 'all' ? 'All Study Styles' : st}
              </button>
            ))}
          </div>
        </div>

        <div className={`${styles.grid} ${styles.grid3}`}>
          {filtered.map((vid) => (
            <div
              key={vid.id}
              className={styles.featurePanel}
              style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span className={styles.featureBadge}>{vid.languageLabel}</span>
                <span className={styles.featureMeta}>{vid.durationLabel}</span>
              </div>
              <h3
                className={styles.featurePanelTitle}
                style={{ fontSize: '16px', margin: 0 }}
              >
                {vid.title}
              </h3>
              <div className={styles.featureMeta}>
                {vid.channelName} · {vid.style}
              </div>
              <p style={{ fontSize: '13px', lineHeight: 1.55 }}>
                {vid.summary}
              </p>
              <div style={{ marginTop: 'auto', paddingTop: '10px' }}>
                <a
                  href={vid.externalSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.featureLink}
                  style={{ fontSize: '13px' }}
                >
                  ▶ Watch on YouTube ↗
                </a>
              </div>
            </div>
          ))}
        </div>
      </PageContent>
    </>
  );
}
