'use client';

import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import { CLASSIC_COMMENTARIES } from '../../../data/study/commentariesAndPerspectives';
import styles from '../../../components/pages/pages.module.css';

export default function CommentariesPage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const tStudy = useTranslations('studyPages');
  const [tradition, setTradition] = useState<string>('all');

  const traditions = useMemo(
    () => [
      'all',
      ...Array.from(new Set(CLASSIC_COMMENTARIES.map((c) => c.tradition))),
    ],
    [],
  );

  const entries = useMemo(
    () =>
      tradition === 'all'
        ? CLASSIC_COMMENTARIES
        : CLASSIC_COMMENTARIES.filter((c) => c.tradition === tradition),
    [tradition],
  );

  return (
    <>
      <PageHeader
        title={tStudy('commentariesTitle')}
        subtitle={tStudy('commentariesSubtitle')}
      />
      <PageContent>
        <div className={styles.featurePanel} style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {traditions.map((tr) => (
              <button
                key={tr}
                type="button"
                className={`${styles.tab} ${tradition === tr ? styles.tabActive : ''}`}
                onClick={() => setTradition(tr)}
              >
                {tr === 'all' ? 'All Traditions' : tr}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {entries.map((item) => (
            <div key={item.id} className={styles.featurePanel}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <div>
                  <span className={styles.featureMeta}>
                    {item.era} · {item.tradition} · {item.licence}
                  </span>
                  <h3
                    className={styles.featurePanelTitle}
                    style={{ marginTop: '2px' }}
                  >
                    {item.author} — {item.workTitle}
                  </h3>
                </div>
                <Link
                  href={`/read?book=${item.bookId}&chapter=${item.chapterNumber}&verse=1`}
                  locale={locale}
                  className={styles.featureBadge}
                  style={{ textDecoration: 'none' }}
                >
                  Passage {item.verseRange} ↗
                </Link>
              </div>
              <blockquote
                style={{
                  marginTop: '10px',
                  borderLeft: '3px solid var(--color-accent)',
                  paddingLeft: '12px',
                  fontFamily: 'var(--font-serif)',
                  fontSize: '16px',
                  lineHeight: 1.6,
                }}
              >
                “{item.excerpt}”
              </blockquote>
              <div
                style={{ marginTop: '10px', fontSize: '13px', fontWeight: 600 }}
              >
                Summary Takeaway: {item.takeaway}
              </div>
            </div>
          ))}
        </div>
      </PageContent>
    </>
  );
}
