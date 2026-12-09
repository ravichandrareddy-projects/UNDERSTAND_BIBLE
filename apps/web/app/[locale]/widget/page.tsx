'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { getDailyWord } from '../../../data/bible/dailyWords';
import {
  computeBibleProgress,
  getPreferredTradition,
  loadCompletedChapters,
  type CompletedChaptersMap,
} from '../../../lib/progress/bibleProgress';
import { applyThemeWithTransition } from '../../../lib/theme/themeTransition';
import styles from '../../../components/pages/pages.module.css';

export default function WidgetPage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const tStudy = useTranslations('studyPages');
  const tToday = useTranslations('today');
  const tNav = useTranslations('nav');
  const tHeader = useTranslations('header');
  const [completedChapters, setCompletedChapters] =
    useState<CompletedChaptersMap>({});
  const [tradition, setTradition] = useState<
    'protestant' | 'catholic' | 'orthodox'
  >('protestant');
  const [isGlass, setIsGlass] = useState(false);

  useEffect(() => {
    setCompletedChapters(loadCompletedChapters());
    setTradition(getPreferredTradition());
    setIsGlass(document.documentElement.getAttribute('data-theme') === 'glass');
  }, []);

  const dailyWord = useMemo(() => getDailyWord(new Date(), locale), [locale]);
  const progress = useMemo(
    () => computeBibleProgress(completedChapters, tradition),
    [completedChapters, tradition],
  );

  return (
    <div style={{ maxWidth: '420px', margin: '24px auto', padding: '0 16px' }}>
      <div className={styles.featurePanel}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '10px',
          }}
        >
          <span className={styles.featureBadge}>✦ {tStudy('widgetTitle')}</span>
          <button
            type="button"
            className={styles.tab}
            style={{ fontSize: '11px', padding: '4px 10px' }}
            onClick={() => {
              const next = isGlass ? 'light' : 'glass';
              setIsGlass(!isGlass);
              applyThemeWithTransition(next);
            }}
          >
            {isGlass ? tHeader('normalTheme') : tHeader('glassTheme')}
          </button>
        </div>

        <h2
          className={styles.featurePanelTitle}
          style={{ fontSize: '19px', marginBottom: '6px' }}
        >
          {dailyWord.word} · {dailyWord.reference} ({dailyWord.editionCode})
        </h2>
        <blockquote
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '16px',
            fontStyle: 'italic',
            lineHeight: 1.5,
            marginBottom: '12px',
          }}
        >
          “{dailyWord.verseText}”
        </blockquote>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '12px',
            marginBottom: '6px',
          }}
        >
          <span>{tToday('bibleCompleted')}</span>
          <strong>
            {progress.percentLabel} ({progress.completedChapters}/
            {progress.totalChapters})
          </strong>
        </div>
        <div
          style={{
            height: '6px',
            borderRadius: '999px',
            background: 'rgba(197,161,90,0.2)',
            overflow: 'hidden',
            marginBottom: '14px',
          }}
        >
          <div
            style={{
              width: `${progress.percent}%`,
              height: '100%',
              background: 'var(--color-accent)',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Link
            href={`/read?book=${dailyWord.bookId}&chapter=${dailyWord.chapterNumber}&verse=${dailyWord.verseNumber}&edition=${dailyWord.editionId}`}
            locale={locale}
            className={`${styles.themeBtn} ${styles.themeBtnActive}`}
            style={{ textDecoration: 'none' }}
          >
            {tToday('readPrefix')} →
          </Link>
          <Link
            href="/wallpapers"
            locale={locale}
            className={styles.themeBtn}
            style={{ textDecoration: 'none' }}
          >
            {tNav('wallpapers')}
          </Link>
          <Link
            href="/concordance"
            locale={locale}
            className={styles.themeBtn}
            style={{ textDecoration: 'none' }}
          >
            {tNav('concordance')}
          </Link>
        </div>
      </div>
    </div>
  );
}
