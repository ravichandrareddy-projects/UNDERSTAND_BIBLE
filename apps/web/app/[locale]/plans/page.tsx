'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Tabs } from '../../../components/ui/Tabs';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import styles from '../../../components/pages/pages.module.css';

interface ReadingPlan {
  id: string;
  title: string;
  description: string;
  durationDays: number;
  passages: Array<{
    day: number;
    label: string;
    bookId: string;
    chapter: number;
  }>;
}

const CURATED_PLANS: ReadingPlan[] = [
  {
    id: 'creation-to-covenant',
    title: '7-Day Foundations: Creation, Shepherd & Messiah',
    description:
      'Walk gently through key Old and New Testament anchors at your own pace.',
    durationDays: 7,
    passages: [
      { day: 1, label: 'Genesis 1 — Creation', bookId: 'GEN', chapter: 1 },
      {
        day: 2,
        label: 'Genesis 12 — Call of Abraham',
        bookId: 'GEN',
        chapter: 12,
      },
      { day: 3, label: 'Exodus 14 — Deliverance', bookId: 'EXO', chapter: 14 },
      {
        day: 4,
        label: 'Psalm 23 — The Good Shepherd',
        bookId: 'PSA',
        chapter: 23,
      },
      {
        day: 5,
        label: 'Isaiah 53 — Suffering Servant',
        bookId: 'ISA',
        chapter: 53,
      },
      { day: 6, label: 'John 3 — Born From Above', bookId: 'JHN', chapter: 3 },
      { day: 7, label: 'Romans 8 — No Separation', bookId: 'ROM', chapter: 8 },
    ],
  },
  {
    id: 'gospels-and-love',
    title: '5-Day Life of Jesus & Love Chapter',
    description:
      'Short daily portions centering on the Incarnation, Sermon on the Mount, and 1 Cor 13.',
    durationDays: 5,
    passages: [
      {
        day: 1,
        label: 'Matthew 1 — Royal Genealogy',
        bookId: 'MAT',
        chapter: 1,
      },
      {
        day: 2,
        label: 'Luke 2 — Bethlehem Nativity',
        bookId: 'LUK',
        chapter: 2,
      },
      { day: 3, label: 'Matthew 5 — Beatitudes', bookId: 'MAT', chapter: 5 },
      { day: 4, label: 'John 1 — Eternal Word', bookId: 'JHN', chapter: 1 },
      {
        day: 5,
        label: '1 Corinthians 13 — Way of Love',
        bookId: '1CO',
        chapter: 13,
      },
    ],
  },
];

const PLANS_STORAGE_KEY = 'understand_bible_active_plans';

export default function PlansPage() {
  const t = useTranslations('plans');
  const tStudyUi = useTranslations('studyUi');
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';

  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [completedPortions, setCompletedPortions] = useState<
    Record<string, boolean>
  >({});
  const [customTitle, setCustomTitle] = useState('');
  const [customPlans, setCustomPlans] = useState<ReadingPlan[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PLANS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.enrolledIds))
          setEnrolledIds(parsed.enrolledIds);
        if (parsed.completedPortions)
          setCompletedPortions(parsed.completedPortions);
        if (Array.isArray(parsed.customPlans))
          setCustomPlans(parsed.customPlans);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persistPlans = (
    nextEnrolled: string[],
    nextCompleted: Record<string, boolean>,
    nextCustom: ReadingPlan[],
  ) => {
    try {
      localStorage.setItem(
        PLANS_STORAGE_KEY,
        JSON.stringify({
          enrolledIds: nextEnrolled,
          completedPortions: nextCompleted,
          customPlans: nextCustom,
        }),
      );
    } catch {
      // Ignore storage errors
    }
  };

  const toggleEnroll = (planId: string) => {
    const next = enrolledIds.includes(planId)
      ? enrolledIds.filter((id) => id !== planId)
      : [...enrolledIds, planId];
    setEnrolledIds(next);
    persistPlans(next, completedPortions, customPlans);
  };

  const togglePortion = (planId: string, day: number) => {
    const key = `${planId}_${day}`;
    const next = { ...completedPortions, [key]: !completedPortions[key] };
    setCompletedPortions(next);
    persistPlans(enrolledIds, next, customPlans);
  };

  const allPlans = [...CURATED_PLANS, ...customPlans];
  const activePlans = allPlans.filter((p) => enrolledIds.includes(p.id));

  const myPlansContent =
    activePlans.length === 0 ? (
      <EmptyState
        icon="📋"
        title={t('noPlans')}
        description="Start a calm reading plan from the Browse Plans tab whenever you want optional structure."
      />
    ) : (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {activePlans.map((plan) => {
          const doneCount = plan.passages.filter(
            (p) => completedPortions[`${plan.id}_${p.day}`],
          ).length;
          return (
            <div key={plan.id} className={styles.featurePanel}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <div>
                  <h3 className={styles.featurePanelTitle}>{plan.title}</h3>
                  <div className={styles.featureMeta}>
                    {doneCount} / {plan.passages.length} readings completed
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="small"
                  onClick={() => toggleEnroll(plan.id)}
                >
                  Leave Plan
                </Button>
              </div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  marginTop: '12px',
                }}
              >
                {plan.passages.map((p) => {
                  const checked = Boolean(
                    completedPortions[`${plan.id}_${p.day}`],
                  );
                  return (
                    <div
                      key={p.day}
                      className={styles.featureCard}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePortion(plan.id, p.day)}
                        />
                        <strong>
                          Day {p.day}: {p.label}
                        </strong>
                      </label>
                      <Link
                        href={`/read?book=${p.bookId}&chapter=${p.chapter}&verse=1`}
                        locale={locale}
                        className={styles.featureLink}
                      >
                        Open Reading ↗
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );

  const browseContent = (
    <div className={`${styles.grid} ${styles.grid2}`}>
      {allPlans.map((plan) => {
        const isEnrolled = enrolledIds.includes(plan.id);
        return (
          <div key={plan.id} className={styles.featurePanel}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span className={styles.featureBadge}>
                {plan.durationDays} Days · Unforced Pace
              </span>
            </div>
            <h3
              className={styles.featurePanelTitle}
              style={{ marginTop: '8px' }}
            >
              {plan.title}
            </h3>
            <p className={styles.featurePanelDesc}>{plan.description}</p>
            <Button
              variant={isEnrolled ? 'secondary' : 'primary'}
              onClick={() => toggleEnroll(plan.id)}
            >
              {isEnrolled ? '✓ Enrolled (Active in My Plans)' : t('startPlan')}
            </Button>
          </div>
        );
      })}
    </div>
  );

  const customContent = (
    <div className={styles.featurePanel}>
      <h3 className={styles.featurePanelTitle}>Create Personal Reading Plan</h3>
      <p className={styles.featurePanelDesc}>
        Build a custom calm reading plan saved directly to your device.
      </p>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <input
          type="text"
          className={styles.searchInput}
          style={{ maxWidth: '340px', paddingInlineStart: '16px' }}
          value={customTitle}
          onChange={(e) => setCustomTitle(e.target.value)}
          placeholder="Plan title (e.g., Psalms & Proverbs Study)"
        />
        <Button
          variant="primary"
          onClick={() => {
            const clean = customTitle.trim();
            if (!clean) return;
            const created: ReadingPlan = {
              id: `custom-${Date.now()}`,
              title: clean,
              description: 'Personal locally saved reading plan.',
              durationDays: 3,
              passages: [
                { day: 1, label: 'Psalm 1', bookId: 'PSA', chapter: 1 },
                { day: 2, label: 'Psalm 23', bookId: 'PSA', chapter: 23 },
                { day: 3, label: 'John 1', bookId: 'JHN', chapter: 1 },
              ],
            };
            const nextCustom = [...customPlans, created];
            const nextEnrolled = [...enrolledIds, created.id];
            setCustomPlans(nextCustom);
            setEnrolledIds(nextEnrolled);
            setCustomTitle('');
            persistPlans(nextEnrolled, completedPortions, nextCustom);
          }}
        >
          Create &amp; Enroll
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <PageHeader title={t('title')} subtitle={tStudyUi('plansSubtitle')} />
      <PageContent>
        <Tabs
          tabs={[
            {
              id: 'my',
              label: `${t('myPlans')} (${activePlans.length})`,
              content: myPlansContent,
            },
            { id: 'browse', label: t('browse'), content: browseContent },
            { id: 'custom', label: t('custom'), content: customContent },
          ]}
        />
      </PageContent>
    </>
  );
}
