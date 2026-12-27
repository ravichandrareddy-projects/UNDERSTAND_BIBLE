'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { Card, CardTitle, CardDescription } from '../../../components/ui/Card';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import styles from '../../../components/pages/pages.module.css';

interface ExploreTopicHighlight {
  label: string;
  href: string;
}

interface ExploreItem {
  key: string;
  titleOverride?: string;
  descOverride?: string;
  badgeLabel?: string;
  icon: string;
  href: string;
  highlights: ExploreTopicHighlight[];
}

const EXPLORE_ITEMS: ExploreItem[] = [
  {
    key: 'people',
    badgeLabel: '180+ People',
    icon: '👥',
    href: '/people',
    highlights: [
      { label: 'People Directory (180+ Indexed)', href: '/people' },
      { label: 'Family Relations & Parents/Children', href: '/people' },
      { label: 'Biblical Map Appearances', href: '/geography' },
      {
        label: 'King David · Prophet Isaiah · Nicodemus',
        href: '/read?book=JHN&chapter=3&verse=1',
      },
    ],
  },
  {
    key: 'vamsavali',
    titleOverride: 'Genealogy',
    badgeLabel: '2 Distinct Accounts',
    descOverride:
      'Explore royal dynasties, patriarchs, Matthew 1 & Luke 3 family trees',
    icon: '🌳',
    href: '/vamsavali',
    highlights: [
      { label: 'Interactive Genealogy Tree', href: '/vamsavali' },
      {
        label: 'Matthew 1 vs Luke 3 (Kept Distinct)',
        href: '/read?book=MAT&chapter=1&verse=1',
      },
      { label: 'Divided Kingdom Royal Houses', href: '/vamsavali' },
    ],
  },
  {
    key: 'geography',
    badgeLabel: 'Interactive Map',
    icon: '🗺',
    href: '/geography',
    highlights: [
      { label: 'Interactive Biblical Coordinate Map', href: '/geography' },
      { label: 'Sea of Galilee & Jerusalem Sites', href: '/geography' },
      {
        label: 'Paul’s Mediterranean Journeys',
        href: '/read?book=ACT&chapter=17&verse=16',
      },
    ],
  },
  {
    key: 'timeline',
    badgeLabel: 'Alternate Dates',
    icon: '⏳',
    href: '/timeline',
    highlights: [
      { label: 'Early vs Late Exodus Dates Differ', href: '/timeline' },
      { label: 'Empires & Archaeological Stones', href: '/timeline' },
    ],
  },
  {
    key: 'culture',
    titleOverride: 'Culture & Daily Life',
    badgeLabel: 'Historical Context',
    descOverride:
      'Ancient feasts, coins, weights, shepherd tools & Greco-Roman customs',
    icon: '🏺',
    href: '/culture',
    highlights: [
      { label: 'Passover, Shekel & Talents Explained', href: '/culture' },
      {
        label: 'Kinsman Redeemer in Ruth 4',
        href: '/read?book=RUT&chapter=4&verse=1',
      },
    ],
  },
  {
    key: 'concordance',
    titleOverride: 'Bible Concordance',
    badgeLabel: 'Hebrew & Greek',
    descOverride:
      'Search exact words & Hebrew/Greek Strong’s roots across Scripture',
    icon: '🔎',
    href: '/concordance',
    highlights: [
      { label: 'Strong’s H7225 Bereshith / G3056 Logos', href: '/concordance' },
      { label: 'Original Word Frequencies', href: '/concordance' },
    ],
  },
  {
    key: 'commentaries',
    titleOverride: 'Commentaries',
    badgeLabel: 'Public Domain',
    descOverride:
      'Classic Public Domain commentators (Henry, Augustine, Spurgeon, Aquinas)',
    icon: '📚',
    href: '/commentaries',
    highlights: [
      {
        label: 'Augustine & Matthew Henry on Genesis 1',
        href: '/commentaries',
      },
      {
        label: 'Spurgeon Treasury of David on Psalm 23',
        href: '/commentaries',
      },
    ],
  },
  {
    key: 'perspectives',
    titleOverride: 'Different Interpretations',
    badgeLabel: 'Compare Views',
    descOverride:
      'Compare Catholic, Orthodox, Reformed & historic Christian views fairly',
    icon: '⚖️',
    href: '/perspectives',
    highlights: [
      {
        label: 'Genesis 1 Days · Matthew 16:18 · John 3:5',
        href: '/perspectives',
      },
      { label: 'Two Genealogies of Jesus Compared', href: '/perspectives' },
    ],
  },
  {
    key: 'qa',
    titleOverride: 'Bible Q & A',
    badgeLabel: 'Citation-Backed',
    descOverride:
      'Citation-grounded answers on canon, manuscripts, history & tough questions',
    icon: '❓',
    href: '/qa',
    highlights: [
      { label: 'Why Protestant (66) vs Catholic (73)?', href: '/qa' },
      { label: 'Save Personal Study Questions', href: '/qa' },
    ],
  },
  {
    key: 'library',
    titleOverride: 'Licensed Bibles Collection',
    badgeLabel: '1,590 Editions',
    descOverride:
      'Browse 1,590 catalogued translations, open offline rights & API plans',
    icon: '🏛',
    href: '/library',
    highlights: [
      { label: 'Tier 1 Open Texts + Tier 2/3 Roadmap', href: '/library' },
      { label: 'Publisher Permission Request Pack', href: '/library' },
    ],
  },
  {
    key: 'videos',
    titleOverride: 'Bible Study Videos & Trusted Resources',
    badgeLabel: 'Fortis+ · Winger · Exp.',
    descOverride:
      'Curated English, Telugu & Hindi video overviews plus trusted ministry links',
    icon: '🎬',
    href: '/videos',
    highlights: [
      {
        label: 'Trusted Resources (Fortis+, Mike Winger, Expedition Bible)',
        href: '/videos#trusted-resources',
      },
      { label: 'Book Overviews & Biblical Word Studies', href: '/videos' },
    ],
  },
  {
    key: 'wallpapers',
    titleOverride: 'Word of the Day Wallpapers',
    badgeLabel: 'Phone & Desktop',
    descOverride:
      'Create & apply custom phone/desktop wallpapers in Normal or Glass styles',
    icon: '🖼',
    href: '/wallpapers',
    highlights: [
      { label: 'Desktop 4K & Mobile Lock Screen Export', href: '/wallpapers' },
    ],
  },
];

export default function ExplorePage() {
  const t = useTranslations('explore');
  const tNav = useTranslations('nav');
  const tStudyPages = useTranslations('studyPages');
  const tStudyUi = useTranslations('studyUi');
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';

  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});

  const toggleExpand = (key: string) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allExpanded = EXPLORE_ITEMS.every((item) =>
    Boolean(expandedKeys[item.key]),
  );

  const handleToggleAll = () => {
    const nextState = !allExpanded;
    const next: Record<string, boolean> = {};
    for (const item of EXPLORE_ITEMS) {
      next[item.key] = nextState;
    }
    setExpandedKeys(next);
  };

  return (
    <>
      <PageHeader title={t('title')} subtitle={tStudyUi('exploreSubtitle')} />
      <PageContent>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
            marginBottom: 'var(--space-4)',
          }}
        >
          <span className={styles.featureBadge}>
            {EXPLORE_ITEMS.length} {tStudyUi('hubsBadge')}
          </span>
          <div
            style={{
              display: 'flex',
              gap: '8px',
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            <Link
              href="/search"
              locale={locale}
              className={styles.tab}
              style={{ textDecoration: 'none' }}
            >
              <span>{tNav('search')} →</span>
            </Link>
            <button
              type="button"
              className={`${styles.tab} ${allExpanded ? styles.tabActive : ''}`}
              onClick={handleToggleAll}
              aria-expanded={allExpanded}
            >
              {allExpanded ? tStudyUi('collapseAll') : tStudyUi('expandAll')}
            </button>
          </div>
        </div>

        <div className={`${styles.grid} ${styles.grid4}`}>
          {EXPLORE_ITEMS.map((item) => {
            const isExpanded = Boolean(expandedKeys[item.key]);
            const subtitleKey = `${item.key}Subtitle` as
              | 'peopleSubtitle'
              | 'geographySubtitle'
              | 'timelineSubtitle'
              | 'cultureSubtitle'
              | 'concordanceSubtitle'
              | 'commentariesSubtitle'
              | 'perspectivesSubtitle'
              | 'qaSubtitle'
              | 'librarySubtitle'
              | 'videosSubtitle'
              | 'wallpapersSubtitle';
            const displayTitle =
              locale !== 'en'
                ? tNav(
                    item.key as
                      | 'people'
                      | 'vamsavali'
                      | 'geography'
                      | 'timeline'
                      | 'culture'
                      | 'concordance'
                      | 'commentaries'
                      | 'perspectives'
                      | 'qa'
                      | 'library'
                      | 'videos'
                      | 'wallpapers',
                  )
                : item.titleOverride ||
                  t(
                    item.key as
                      'people' | 'vamsavali' | 'geography' | 'timeline',
                  );
            const displayDesc =
              locale !== 'en'
                ? item.key === 'vamsavali'
                  ? t('vamsavaliDesc')
                  : tStudyPages(subtitleKey)
                : item.descOverride ||
                  t(
                    `${item.key}Desc` as
                      | 'peopleDesc'
                      | 'vamsavaliDesc'
                      | 'geographyDesc'
                      | 'timelineDesc',
                  );

            return (
              <Card
                key={item.key}
                style={{
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    flexWrap: 'wrap',
                    marginBlockEnd: 'var(--space-3)',
                  }}
                >
                  <div style={{ fontSize: '2rem' }} aria-hidden="true">
                    {item.icon}
                  </div>
                  {item.badgeLabel && (
                    <span className={styles.featureBadge}>
                      {item.badgeLabel}
                    </span>
                  )}
                </div>
                <CardTitle>{displayTitle}</CardTitle>
                <CardDescription>{displayDesc}</CardDescription>

                {isExpanded && (
                  <div
                    style={{
                      marginTop: '14px',
                      paddingTop: '12px',
                      borderTop: '1px solid var(--color-border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        color: 'var(--color-text-muted)',
                      }}
                    >
                      What&apos;s inside
                    </span>
                    {item.highlights.map((hl) => (
                      <Link
                        key={hl.label}
                        href={hl.href}
                        locale={locale}
                        className={styles.featureLink}
                        style={{
                          justifyContent: 'space-between',
                          width: '100%',
                        }}
                      >
                        <span>{hl.label}</span>
                        <span>↗</span>
                      </Link>
                    ))}
                  </div>
                )}

                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    flexWrap: 'wrap',
                  }}
                >
                  <button
                    type="button"
                    className={`${styles.tab} ${isExpanded ? styles.tabActive : ''}`}
                    style={{
                      padding: '4px 12px',
                      fontSize: '12px',
                      minHeight: '30px',
                    }}
                    onClick={() => toggleExpand(item.key)}
                    aria-expanded={isExpanded}
                  >
                    {isExpanded ? 'Hide Topics ▴' : 'Topics ▾'}
                  </button>

                  <Link
                    href={item.href}
                    locale={locale}
                    className={styles.featureLink}
                    style={{ fontSize: '13px' }}
                  >
                    {tStudyUi('openBtn')}
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </PageContent>
    </>
  );
}
