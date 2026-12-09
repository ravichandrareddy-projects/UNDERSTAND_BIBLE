'use client';

import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import { BIBLICAL_CULTURE } from '../../../data/study/cultureHistoryQaVideos';
import styles from '../../../components/pages/pages.module.css';

export default function CulturePage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const tStudy = useTranslations('studyPages');
  const [selectedEra, setSelectedEra] = useState<string>('all');

  const eras = useMemo(
    () => ['all', ...Array.from(new Set(BIBLICAL_CULTURE.map((c) => c.era)))],
    [],
  );

  const items = useMemo(
    () =>
      selectedEra === 'all'
        ? BIBLICAL_CULTURE
        : BIBLICAL_CULTURE.filter((c) => c.era === selectedEra),
    [selectedEra],
  );

  return (
    <>
      <PageHeader
        title={tStudy('cultureTitle')}
        subtitle={tStudy('cultureSubtitle')}
      />
      <PageContent>
        <div className={styles.featurePanel} style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {eras.map((era) => (
              <button
                key={era}
                type="button"
                className={`${styles.tab} ${selectedEra === era ? styles.tabActive : ''}`}
                onClick={() => setSelectedEra(era)}
              >
                {era === 'all' ? 'All Biblical Eras' : era}
              </button>
            ))}
          </div>
        </div>

        <div className={`${styles.grid} ${styles.grid2}`}>
          {items.map((item) => (
            <div key={item.id} className={styles.featurePanel}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '6px',
                }}
              >
                <h3 className={styles.featurePanelTitle}>{item.title}</h3>
                <span className={styles.featureBadge}>{item.category}</span>
              </div>
              <div className={styles.featureMeta}>{item.era}</div>
              <p
                style={{
                  marginTop: '8px',
                  fontSize: '13.5px',
                  lineHeight: 1.6,
                }}
              >
                {item.summary}
              </p>
              <p
                style={{ marginTop: '8px', fontSize: '13px', lineHeight: 1.55 }}
              >
                <strong>Why it illuminates Scripture:</strong>{' '}
                {item.whyItMattersInReading}
              </p>
              <div
                style={{
                  marginTop: '8px',
                  padding: '8px 10px',
                  borderRadius: '10px',
                  background: 'rgba(197, 161, 90, 0.12)',
                  fontSize: '12px',
                }}
              >
                <strong>Everyday Picture:</strong> {item.modernIntuition}
              </div>
              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  flexWrap: 'wrap',
                  marginTop: '12px',
                }}
              >
                {item.keyRefs.map((r) => (
                  <Link
                    key={r.ref}
                    href={`/read?book=${r.bookId}&chapter=${r.chapter}&verse=${r.verse}`}
                    locale={locale}
                    className={styles.featureLink}
                  >
                    Read {r.ref} ↗
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </PageContent>
    </>
  );
}
