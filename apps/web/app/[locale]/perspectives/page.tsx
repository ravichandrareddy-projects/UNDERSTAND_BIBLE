'use client';

import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import { SCRIPTURE_INTERPRETATIONS } from '../../../data/study/commentariesAndPerspectives';
import styles from '../../../components/pages/pages.module.css';

export default function PerspectivesPage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const tStudy = useTranslations('studyPages');

  return (
    <>
      <PageHeader
        title={tStudy('perspectivesTitle')}
        subtitle={tStudy('perspectivesSubtitle')}
      />
      <PageContent>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {SCRIPTURE_INTERPRETATIONS.map((item) => (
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
                  <span className={styles.featureBadge}>{item.passageRef}</span>
                  <h2
                    className={styles.featurePanelTitle}
                    style={{ marginTop: '8px', fontSize: '20px' }}
                  >
                    {item.question}
                  </h2>
                </div>
                <Link
                  href={`/read?book=${item.bookId}&chapter=${item.chapterNumber}&verse=1`}
                  locale={locale}
                  className={styles.featureLink}
                >
                  Open Passage in Reader ↗
                </Link>
              </div>

              <div
                style={{
                  marginTop: '10px',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  background: 'rgba(46, 125, 62, 0.12)',
                  border: '1px solid rgba(46, 125, 62, 0.35)',
                  fontSize: '13.5px',
                  lineHeight: 1.55,
                }}
              >
                <strong>Core Shared Christian Agreement:</strong>{' '}
                {item.sharedCoreAgreement}
              </div>

              <div
                className={`${styles.grid} ${styles.grid3}`}
                style={{ marginTop: '14px' }}
              >
                {item.views.map((view) => (
                  <div key={view.tradition} className={styles.featureCard}>
                    <div className={styles.featureCardTitle}>
                      {view.tradition}
                    </div>
                    <div className={styles.featureMeta}>{view.era}</div>
                    <p className={styles.featureDesc}>{view.summary}</p>
                    <p
                      style={{
                        marginTop: '8px',
                        fontSize: '12px',
                        opacity: 0.9,
                      }}
                    >
                      <strong>Reasoning:</strong> {view.keyArguments}
                    </p>
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '6px',
                        marginTop: '10px',
                      }}
                    >
                      {view.supportingRefs.map((r) => (
                        <span key={r} className={styles.featureBadge}>
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p
                style={{
                  marginTop: '10px',
                  fontSize: '11.5px',
                  color: 'var(--color-text-muted)',
                }}
              >
                {item.citationsNote}
              </p>
            </div>
          ))}
        </div>
      </PageContent>
    </>
  );
}
