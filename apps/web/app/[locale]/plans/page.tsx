'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { getBooksForTradition } from '../../../data/bible/books';
import { getPreferredTradition } from '../../../lib/progress/bibleProgress';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Tabs } from '../../../components/ui/Tabs';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import styles from '../../../components/pages/pages.module.css';

interface DayPortionRef {
  bookId: string;
  bookName: string;
  chapter: number;
}

interface PlanPassage {
  day: number;
  label: string;
  bookId: string;
  chapter: number;
  dateLabel?: string;
  portions?: DayPortionRef[];
}

interface ReadingPlan {
  id: string;
  title: string;
  category?: string;
  description: string;
  durationDays: number;
  selectedBookIds?: string[];
  totalChapters?: number;
  chaptersPerDay?: number;
  startDate?: string;
  endDate?: string;
  passages: PlanPassage[];
}

const CURATED_PLANS: ReadingPlan[] = [
  {
    id: 'creation-to-covenant',
    title: '7-Day Foundations: Creation, Shepherd & Messiah',
    category: 'Foundations',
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
    category: 'Gospels',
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
  {
    id: 'psalms-of-comfort',
    title: '10-Day Psalms of Worship & Refuge',
    category: 'Psalms & Proverbs',
    description:
      'Anchor each day in praise, honest lament, and quiet trust in the Shepherd King.',
    durationDays: 10,
    passages: [
      { day: 1, label: 'Psalm 1 — Two Ways', bookId: 'PSA', chapter: 1 },
      {
        day: 2,
        label: 'Psalm 8 — Majesty of Creation',
        bookId: 'PSA',
        chapter: 8,
      },
      {
        day: 3,
        label: 'Psalm 19 — Heavens Declare',
        bookId: 'PSA',
        chapter: 19,
      },
      { day: 4, label: 'Psalm 23 — Good Shepherd', bookId: 'PSA', chapter: 23 },
      {
        day: 5,
        label: 'Psalm 27 — Light & Salvation',
        bookId: 'PSA',
        chapter: 27,
      },
      {
        day: 6,
        label: 'Psalm 46 — Mighty Fortress',
        bookId: 'PSA',
        chapter: 46,
      },
      { day: 7, label: 'Psalm 51 — Clean Heart', bookId: 'PSA', chapter: 51 },
      {
        day: 8,
        label: 'Psalm 91 — Shelter Most High',
        bookId: 'PSA',
        chapter: 91,
      },
      {
        day: 9,
        label: 'Psalm 103 — Bless the LORD',
        bookId: 'PSA',
        chapter: 103,
      },
      {
        day: 10,
        label: 'Psalm 139 — Searched & Known',
        bookId: 'PSA',
        chapter: 139,
      },
    ],
  },
  {
    id: 'proverbs-wisdom',
    title: '8-Day Proverbs: Everyday Wisdom & Integrity',
    category: 'Psalms & Proverbs',
    description:
      'Practical wisdom for speech, work, humility, friendship, and reverent discernment.',
    durationDays: 8,
    passages: [
      {
        day: 1,
        label: 'Proverbs 1 — Beginning of Knowledge',
        bookId: 'PRO',
        chapter: 1,
      },
      {
        day: 2,
        label: 'Proverbs 3 — Trust With All Your Heart',
        bookId: 'PRO',
        chapter: 3,
      },
      {
        day: 3,
        label: 'Proverbs 4 — Guard Your Heart',
        bookId: 'PRO',
        chapter: 4,
      },
      {
        day: 4,
        label: 'Proverbs 8 — Wisdom’s Call',
        bookId: 'PRO',
        chapter: 8,
      },
      {
        day: 5,
        label: 'Proverbs 11 — Integrity & Generosity',
        bookId: 'PRO',
        chapter: 11,
      },
      {
        day: 6,
        label: 'Proverbs 15 — Gentle Answer',
        bookId: 'PRO',
        chapter: 15,
      },
      {
        day: 7,
        label: 'Proverbs 22 — Good Name & Diligence',
        bookId: 'PRO',
        chapter: 22,
      },
      {
        day: 8,
        label: 'Proverbs 31 — Noble Character',
        bookId: 'PRO',
        chapter: 31,
      },
    ],
  },
  {
    id: 'pentateuch-pillars',
    title: '10-Day Pentateuch: Torah & Covenant Journey',
    category: 'Pentateuch',
    description:
      'Trace the Five Books of Moses from Eden and Abraham through Sinai to the Jordan.',
    durationDays: 10,
    passages: [
      { day: 1, label: 'Genesis 1 — Creation', bookId: 'GEN', chapter: 1 },
      {
        day: 2,
        label: 'Genesis 15 — Covenant by Faith',
        bookId: 'GEN',
        chapter: 15,
      },
      { day: 3, label: 'Exodus 3 — Burning Bush', bookId: 'EXO', chapter: 3 },
      {
        day: 4,
        label: 'Exodus 14 — Crossing the Sea',
        bookId: 'EXO',
        chapter: 14,
      },
      {
        day: 5,
        label: 'Exodus 20 — Ten Commandments',
        bookId: 'EXO',
        chapter: 20,
      },
      {
        day: 6,
        label: 'Leviticus 16 — Day of Atonement',
        bookId: 'LEV',
        chapter: 16,
      },
      {
        day: 7,
        label: 'Leviticus 19 — Love Your Neighbor',
        bookId: 'LEV',
        chapter: 19,
      },
      {
        day: 8,
        label: 'Numbers 6 — Aaronic Blessing',
        bookId: 'NUM',
        chapter: 6,
      },
      { day: 9, label: 'Deuteronomy 6 — The Shema', bookId: 'DEU', chapter: 6 },
      {
        day: 10,
        label: 'Deuteronomy 30 — Choose Life',
        bookId: 'DEU',
        chapter: 30,
      },
    ],
  },
  {
    id: 'four-gospels-parables',
    title: '8-Day Signs, Parables & Cross in the Four Gospels',
    category: 'Gospels',
    description:
      'Walk through signature teachings and miracles across Matthew, Mark, Luke, and John.',
    durationDays: 8,
    passages: [
      {
        day: 1,
        label: 'Matthew 6 — Lord’s Prayer & Trust',
        bookId: 'MAT',
        chapter: 6,
      },
      {
        day: 2,
        label: 'Mark 4 — Parables & Stilled Storm',
        bookId: 'MRK',
        chapter: 4,
      },
      { day: 3, label: 'Luke 10 — Good Samaritan', bookId: 'LUK', chapter: 10 },
      { day: 4, label: 'Luke 15 — Prodigal Son', bookId: 'LUK', chapter: 15 },
      { day: 5, label: 'John 6 — Bread of Life', bookId: 'JHN', chapter: 6 },
      { day: 6, label: 'John 15 — True Vine', bookId: 'JHN', chapter: 15 },
      {
        day: 7,
        label: 'John 19 — The Crucifixion',
        bookId: 'JHN',
        chapter: 19,
      },
      { day: 8, label: 'John 20 — Empty Tomb', bookId: 'JHN', chapter: 20 },
    ],
  },
  {
    id: 'acts-early-church',
    title: '7-Day Acts: Jerusalem to Rome',
    category: 'Early Church',
    description:
      'Follow Pentecost, Stephen’s witness, Cornelius’ household, Athens, and Paul’s voyage.',
    durationDays: 7,
    passages: [
      {
        day: 1,
        label: 'Acts 2 — Pentecost Outpouring',
        bookId: 'ACT',
        chapter: 2,
      },
      {
        day: 2,
        label: 'Acts 7 — Stephen’s Testimony',
        bookId: 'ACT',
        chapter: 7,
      },
      { day: 3, label: 'Acts 9 — Damascus Road', bookId: 'ACT', chapter: 9 },
      {
        day: 4,
        label: 'Acts 10 — Door to the Nations',
        bookId: 'ACT',
        chapter: 10,
      },
      {
        day: 5,
        label: 'Acts 15 — Jerusalem Council',
        bookId: 'ACT',
        chapter: 15,
      },
      {
        day: 6,
        label: 'Acts 17 — Mars Hill in Athens',
        bookId: 'ACT',
        chapter: 17,
      },
      {
        day: 7,
        label: 'Acts 28 — Preaching in Rome',
        bookId: 'ACT',
        chapter: 28,
      },
    ],
  },
  {
    id: 'epistles-grace-hope',
    title: '7-Day Letters of Grace & Renewal',
    category: 'Epistles',
    description:
      'Key chapters from Romans, Galatians, Ephesians, Philippians, Hebrews, and James.',
    durationDays: 7,
    passages: [
      { day: 1, label: 'Romans 5 — Peace With God', bookId: 'ROM', chapter: 5 },
      {
        day: 2,
        label: 'Romans 12 — Living Sacrifice',
        bookId: 'ROM',
        chapter: 12,
      },
      {
        day: 3,
        label: 'Galatians 5 — Fruit of the Spirit',
        bookId: 'GAL',
        chapter: 5,
      },
      {
        day: 4,
        label: 'Ephesians 2 — Grace Through Faith',
        bookId: 'EPH',
        chapter: 2,
      },
      {
        day: 5,
        label: 'Philippians 2 — Mind of Christ',
        bookId: 'PHP',
        chapter: 2,
      },
      {
        day: 6,
        label: 'Hebrews 11 — Hall of Faith',
        bookId: 'HEB',
        chapter: 11,
      },
      { day: 7, label: 'James 1 — Hearers & Doers', bookId: 'JAS', chapter: 1 },
    ],
  },
  {
    id: 'prophets-hope',
    title: '6-Day Major & Minor Prophets: Justice & Restoration',
    category: 'Prophets',
    description:
      'Hear Isaiah, Jeremiah, Ezekiel, Micah, and Habakkuk proclaim hope beyond exile.',
    durationDays: 6,
    passages: [
      {
        day: 1,
        label: 'Isaiah 6 — Holy, Holy, Holy',
        bookId: 'ISA',
        chapter: 6,
      },
      {
        day: 2,
        label: 'Isaiah 40 — Comfort My People',
        bookId: 'ISA',
        chapter: 40,
      },
      {
        day: 3,
        label: 'Jeremiah 31 — New Covenant',
        bookId: 'JER',
        chapter: 31,
      },
      {
        day: 4,
        label: 'Ezekiel 37 — Valley of Dry Bones',
        bookId: 'EZK',
        chapter: 37,
      },
      {
        day: 5,
        label: 'Micah 6 — Act Justly, Love Mercy',
        bookId: 'MIC',
        chapter: 6,
      },
      {
        day: 6,
        label: 'Habakkuk 3 — Rejoice in the LORD',
        bookId: 'HAB',
        chapter: 3,
      },
    ],
  },
];

type CustomBookCategoryFilter =
  | 'ALL'
  | 'law'
  | 'history'
  | 'wisdom'
  | 'prophets'
  | 'gospels_acts'
  | 'epistles_rev';

const BOOK_SECTION_CATEGORIES: Array<{
  id: CustomBookCategoryFilter;
  label: string;
}> = [
  { id: 'ALL', label: 'All Genres' },
  { id: 'law', label: 'Pentateuch (Law)' },
  { id: 'history', label: 'Historical Books' },
  { id: 'wisdom', label: 'Psalms & Proverbs (Wisdom)' },
  { id: 'prophets', label: 'Prophets' },
  { id: 'gospels_acts', label: 'Gospels & Acts' },
  { id: 'epistles_rev', label: 'Epistles & Revelation' },
];

function matchesBookCategory(
  section: string,
  filter: CustomBookCategoryFilter,
): boolean {
  if (filter === 'ALL') return true;
  if (filter === 'prophets') {
    return section === 'major_prophets' || section === 'minor_prophets';
  }
  if (filter === 'gospels_acts') {
    return section === 'gospels' || section === 'acts';
  }
  if (filter === 'epistles_rev') {
    return section === 'epistles' || section === 'revelation';
  }
  return section === filter;
}

const PLANS_STORAGE_KEY = 'understand_bible_active_plans';

function toIsoDateInput(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDaysToIso(isoStart: string, daysToAdd: number): string {
  const base = new Date(`${isoStart}T00:00:00`);
  if (Number.isNaN(base.getTime())) return isoStart;
  base.setDate(base.getDate() + daysToAdd);
  return toIsoDateInput(base);
}

function diffDaysInclusive(isoStart: string, isoEnd: string): number {
  const s = new Date(`${isoStart}T00:00:00`);
  const e = new Date(`${isoEnd}T00:00:00`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
  const diff = Math.round((e.getTime() - s.getTime()) / (24 * 60 * 60 * 1000));
  return diff + 1;
}

function formatReadableDate(iso: string, locale: Locale): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  try {
    return d.toLocaleDateString(locale === 'en' ? 'en-US' : locale, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

function formatPortionGroupLabel(items: DayPortionRef[]): string {
  if (items.length === 0) return '';
  const spans: Array<{ bookName: string; start: number; end: number }> = [];
  for (const item of items) {
    const prev = spans[spans.length - 1];
    if (
      prev &&
      prev.bookName === item.bookName &&
      item.chapter === prev.end + 1
    ) {
      prev.end = item.chapter;
    } else {
      spans.push({
        bookName: item.bookName,
        start: item.chapter,
        end: item.chapter,
      });
    }
  }
  return spans
    .map((s) =>
      s.start === s.end
        ? `${s.bookName} ${s.start}`
        : `${s.bookName} ${s.start}–${s.end}`,
    )
    .join(', ');
}

/**
 * Generates a strict sequential day-by-day schedule from ONLY the selected books.
 * Never introduces unselected, sample, or fallback books.
 */
function buildSequentialSchedule(
  selectedBooks: Array<{ id: string; name: string; chaptersCount: number }>,
  chaptersPerDay: number,
  startIsoDate: string,
): PlanPassage[] {
  if (selectedBooks.length === 0 || chaptersPerDay < 1) return [];

  const flatChapters: DayPortionRef[] = [];
  for (const b of selectedBooks) {
    for (let ch = 1; ch <= b.chaptersCount; ch += 1) {
      flatChapters.push({ bookId: b.id, bookName: b.name, chapter: ch });
    }
  }

  const schedule: PlanPassage[] = [];
  let dayNum = 1;
  for (let i = 0; i < flatChapters.length; i += chaptersPerDay) {
    const slice = flatChapters.slice(i, i + chaptersPerDay);
    const first = slice[0]!;
    schedule.push({
      day: dayNum,
      label: formatPortionGroupLabel(slice),
      bookId: first.bookId,
      chapter: first.chapter,
      dateLabel: addDaysToIso(startIsoDate, dayNum - 1),
      portions: slice,
    });
    dayNum += 1;
  }
  return schedule;
}

export default function PlansPage() {
  const t = useTranslations('plans');
  const tStudyUi = useTranslations('studyUi');
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';

  const tradition = useMemo(() => getPreferredTradition(), []);
  const availableBooks = useMemo(
    () => getBooksForTradition(tradition),
    [tradition],
  );

  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [completedPortions, setCompletedPortions] = useState<
    Record<string, boolean>
  >({});
  const [customPlans, setCustomPlans] = useState<ReadingPlan[]>([]);

  // Search filters for Browse Plans & My Plans
  const [browseSearchQuery, setBrowseSearchQuery] = useState('');
  const [browseCategoryFilter, setBrowseCategoryFilter] = useState('All');
  const [expandedBrowsePlanId, setExpandedBrowsePlanId] = useState<
    string | null
  >(null);
  const [myPlansSearchQuery, setMyPlansSearchQuery] = useState('');
  const [activeTabOverride, setActiveTabOverride] = useState<
    string | undefined
  >(undefined);

  // 3-Step Custom Plan Creator State
  const [creatorStep, setCreatorStep] = useState<1 | 2 | 3>(1);
  const [bookSearchQuery, setBookSearchQuery] = useState('');
  const [bookTestamentFilter, setBookTestamentFilter] = useState<
    'ALL' | 'OT' | 'NT'
  >('ALL');
  const [bookSectionFilter, setBookSectionFilter] =
    useState<CustomBookCategoryFilter>('ALL');
  const [selectedBookIds, setSelectedBookIds] = useState<string[]>([]);
  const [pacingMode, setPacingMode] = useState<'chapters' | 'duration'>(
    'chapters',
  );
  const [chaptersPerDayInput, setChaptersPerDayInput] = useState<string>('3');
  const [durationMethod, setDurationMethod] = useState<'days' | 'endDate'>(
    'days',
  );
  const [targetDaysInput, setTargetDaysInput] = useState<string>('30');
  const [startDateIso] = useState<string>(() => toIsoDateInput(new Date()));
  const [targetEndDateIso, setTargetEndDateIso] = useState<string>(() =>
    addDaysToIso(toIsoDateInput(new Date()), 29),
  );
  const [customTitle, setCustomTitle] = useState('');
  const [creatorError, setCreatorError] = useState<string | null>(null);
  const [createdBanner, setCreatedBanner] = useState<string | null>(null);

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

  // Canonical order strictly matching only selected book IDs
  const selectedBookDetails = useMemo(() => {
    const selectedSet = new Set(selectedBookIds);
    return availableBooks
      .filter((b) => selectedSet.has(b.id))
      .map((b) => ({
        id: b.id,
        name: b.names[locale] || b.names.en,
        englishName: b.names.en,
        chaptersCount: b.chaptersCount,
      }));
  }, [availableBooks, selectedBookIds, locale]);

  const totalSelectedChapters = useMemo(
    () =>
      selectedBookDetails.reduce((acc, item) => acc + item.chaptersCount, 0),
    [selectedBookDetails],
  );

  const visibleSelectableBooks = useMemo(() => {
    const q = bookSearchQuery.trim().toLowerCase();
    return availableBooks.filter((b) => {
      if (
        bookTestamentFilter !== 'ALL' &&
        b.testament !== bookTestamentFilter
      ) {
        return false;
      }
      if (!matchesBookCategory(b.section, bookSectionFilter)) {
        return false;
      }
      if (!q) return true;
      const localName = (b.names[locale] || b.names.en).toLowerCase();
      return (
        localName.includes(q) ||
        b.names.en.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q)
      );
    });
  }, [
    availableBooks,
    bookSearchQuery,
    bookTestamentFilter,
    bookSectionFilter,
    locale,
  ]);

  // Live pacing calculation across Mode A (Chapters/day) and Mode B (Target Days or Target End Date)
  const parsedChaptersPerDay = Number(chaptersPerDayInput);
  const parsedTargetDays =
    durationMethod === 'days'
      ? Number(targetDaysInput)
      : diffDaysInclusive(startDateIso, targetEndDateIso);

  const effectiveDailyPace = useMemo(() => {
    if (totalSelectedChapters <= 0) return 0;
    if (pacingMode === 'chapters') {
      if (!Number.isFinite(parsedChaptersPerDay) || parsedChaptersPerDay < 1) {
        return 0;
      }
      return Math.floor(parsedChaptersPerDay);
    }
    if (!Number.isFinite(parsedTargetDays) || parsedTargetDays < 1) {
      return 0;
    }
    return Math.max(
      1,
      Math.ceil(totalSelectedChapters / Math.floor(parsedTargetDays)),
    );
  }, [
    totalSelectedChapters,
    pacingMode,
    parsedChaptersPerDay,
    parsedTargetDays,
  ]);

  const previewSchedule = useMemo(() => {
    if (selectedBookDetails.length === 0 || effectiveDailyPace < 1) return [];
    return buildSequentialSchedule(
      selectedBookDetails,
      effectiveDailyPace,
      startDateIso,
    );
  }, [selectedBookDetails, effectiveDailyPace, startDateIso]);

  const estimatedTotalDays = previewSchedule.length;
  const estimatedEndDateIso = useMemo(() => {
    if (estimatedTotalDays <= 0) return startDateIso;
    return addDaysToIso(startDateIso, estimatedTotalDays - 1);
  }, [startDateIso, estimatedTotalDays]);

  const isStep1Valid =
    selectedBookDetails.length > 0 && totalSelectedChapters > 0;
  const isStep2Valid =
    pacingMode === 'chapters'
      ? Number.isFinite(parsedChaptersPerDay) && parsedChaptersPerDay >= 1
      : Number.isFinite(parsedTargetDays) && parsedTargetDays >= 1;
  const canCreatePlan =
    isStep1Valid && isStep2Valid && previewSchedule.length > 0;

  const toggleBookSelection = (bookId: string) => {
    setCreatorError(null);
    setCreatedBanner(null);
    setSelectedBookIds((prev) =>
      prev.includes(bookId)
        ? prev.filter((id) => id !== bookId)
        : [...prev, bookId],
    );
  };

  const handleCreateCustomPlan = () => {
    if (!isStep1Valid) {
      setCreatorError(
        'Please select at least 1 Bible book before creating a plan.',
      );
      setCreatorStep(1);
      return;
    }
    if (
      !isStep2Valid ||
      effectiveDailyPace < 1 ||
      previewSchedule.length === 0
    ) {
      setCreatorError(
        pacingMode === 'chapters'
          ? 'Chapters per day must be at least 1.'
          : 'Target duration must be at least 1 day.',
      );
      setCreatorStep(2);
      return;
    }

    const defaultPlanName =
      selectedBookDetails.length === 1
        ? `${selectedBookDetails[0]!.name} (${estimatedTotalDays}-Day Plan)`
        : `${selectedBookDetails
            .map((b) => b.name)
            .slice(0, 2)
            .join(' & ')}${
            selectedBookDetails.length > 2
              ? ` +${selectedBookDetails.length - 2}`
              : ''
          } (${estimatedTotalDays}-Day Plan)`;

    const finalTitle = customTitle.trim() || defaultPlanName;
    const bookNamesSummary = selectedBookDetails.map((b) => b.name).join(', ');

    const created: ReadingPlan = {
      id: `custom-${Date.now()}`,
      title: finalTitle,
      description: `Sequential reading across ${bookNamesSummary} (${totalSelectedChapters} chapters · ~${effectiveDailyPace} ch/day).`,
      durationDays: estimatedTotalDays,
      selectedBookIds: selectedBookDetails.map((b) => b.id),
      totalChapters: totalSelectedChapters,
      chaptersPerDay: effectiveDailyPace,
      startDate: startDateIso,
      endDate: estimatedEndDateIso,
      passages: previewSchedule,
    };

    const nextCustom = [...customPlans, created];
    const nextEnrolled = [...enrolledIds, created.id];
    setCustomPlans(nextCustom);
    setEnrolledIds(nextEnrolled);
    persistPlans(nextEnrolled, completedPortions, nextCustom);

    // Reset creator cleanly and show confirmation
    setCustomTitle('');
    setSelectedBookIds([]);
    setCreatorStep(1);
    setCreatorError(null);
    setCreatedBanner(
      `Created & enrolled "${created.title}" (${created.durationDays} days).`,
    );
    setActiveTabOverride('my');
  };

  const allPlans = useMemo(
    () => [...CURATED_PLANS, ...customPlans],
    [customPlans],
  );
  const activePlans = useMemo(
    () => allPlans.filter((p) => enrolledIds.includes(p.id)),
    [allPlans, enrolledIds],
  );

  const filteredActivePlans = useMemo(() => {
    const q = myPlansSearchQuery.trim().toLowerCase();
    if (!q) return activePlans;
    return activePlans.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.passages.some((item) => item.label.toLowerCase().includes(q)),
    );
  }, [activePlans, myPlansSearchQuery]);

  const browseCategories = useMemo(
    () => [
      'All',
      ...Array.from(new Set(allPlans.map((p) => p.category || 'Custom Plans'))),
    ],
    [allPlans],
  );

  const filteredBrowsePlans = useMemo(() => {
    const q = browseSearchQuery.trim().toLowerCase();
    return allPlans.filter((p) => {
      const cat = p.category || 'Custom Plans';
      if (browseCategoryFilter !== 'All' && cat !== browseCategoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q) ||
        p.passages.some((item) => item.label.toLowerCase().includes(q))
      );
    });
  }, [allPlans, browseSearchQuery, browseCategoryFilter]);

  const myPlansContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {createdBanner && (
        <div
          className={styles.featurePanel}
          role="status"
          style={{ borderColor: '#c5a15a' }}
        >
          <strong>✓ {createdBanner}</strong>
        </div>
      )}

      {activePlans.length > 0 && (
        <div style={{ position: 'relative', maxWidth: '420px' }}>
          <input
            type="search"
            className={styles.searchInput}
            style={{ paddingInlineStart: '16px' }}
            value={myPlansSearchQuery}
            onChange={(e) => setMyPlansSearchQuery(e.target.value)}
            placeholder="Search my plans by title or book..."
            aria-label="Search my active plans"
            data-testid="plans-my-search"
          />
        </div>
      )}

      {activePlans.length === 0 ? (
        <EmptyState
          icon="📋"
          title={t('noPlans')}
          description="Start a calm reading plan from the Browse Plans tab or create your own custom book plan."
        />
      ) : filteredActivePlans.length === 0 ? (
        <div className={styles.placeholderBox}>
          No active plans matched &ldquo;{myPlansSearchQuery}&rdquo;.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredActivePlans.map((plan) => {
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
                      {doneCount} / {plan.passages.length} days completed
                      {plan.startDate && plan.endDate
                        ? ` · ${formatReadableDate(plan.startDate, locale)} → ${formatReadableDate(plan.endDate, locale)}`
                        : ''}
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
                    maxHeight: '420px',
                    overflowY: 'auto',
                    paddingInlineEnd: '4px',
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
      )}
    </div>
  );

  const browseContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '10px',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <input
          type="search"
          className={styles.searchInput}
          style={{
            paddingInlineStart: '16px',
            maxWidth: '420px',
            flex: '1 1 260px',
          }}
          value={browseSearchQuery}
          onChange={(e) => setBrowseSearchQuery(e.target.value)}
          placeholder="Search reading plans by title, topic, or book..."
          aria-label="Search reading plans"
          data-testid="plans-browse-search"
        />
        <span className={styles.featureMeta}>
          Showing {filteredBrowsePlans.length} of {allPlans.length} curated
          plans · Click any plan to expand daily schedule
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {browseCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`${styles.tab} ${browseCategoryFilter === cat ? styles.tabActive : ''}`}
            onClick={() => setBrowseCategoryFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {filteredBrowsePlans.length === 0 ? (
        <div className={styles.placeholderBox}>
          No reading plans matched &ldquo;{browseSearchQuery}&rdquo;.
        </div>
      ) : (
        <div className={`${styles.grid} ${styles.grid2}`}>
          {filteredBrowsePlans.map((plan) => {
            const isEnrolled = enrolledIds.includes(plan.id);
            const isExpanded = expandedBrowsePlanId === plan.id;
            return (
              <div
                key={plan.id}
                className={styles.featurePanel}
                data-testid={`browse-plan-card-${plan.id}`}
                style={{ cursor: 'pointer' }}
                onClick={() =>
                  setExpandedBrowsePlanId((prev) =>
                    prev === plan.id ? null : plan.id,
                  )
                }
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '6px',
                  }}
                >
                  <span className={styles.featureBadge}>
                    {plan.category ? `${plan.category} · ` : ''}
                    {plan.durationDays} Days
                    {plan.totalChapters
                      ? ` · ${plan.totalChapters} Chapters`
                      : ''}
                  </span>
                  <span className={styles.featureMeta}>
                    {isExpanded ? 'Hide Schedule ▴' : 'Expand Schedule ▾'}
                  </span>
                </div>
                <h3
                  className={styles.featurePanelTitle}
                  style={{ marginTop: '8px' }}
                >
                  {plan.title}
                </h3>
                <p className={styles.featurePanelDesc}>{plan.description}</p>

                {isExpanded && (
                  <div
                    data-testid={`browse-plan-expanded-${plan.id}`}
                    style={{
                      marginBottom: '12px',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      background: 'var(--color-surface-hover)',
                      border: '1px solid var(--color-border-subtle)',
                      maxHeight: '220px',
                      overflowY: 'auto',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {plan.passages.map((p) => (
                      <div
                        key={p.day}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '12.5px',
                          gap: '8px',
                        }}
                      >
                        <span>
                          <strong>Day {p.day}:</strong> {p.label}
                        </span>
                        <Link
                          href={`/read?book=${p.bookId}&chapter=${p.chapter}&verse=1`}
                          locale={locale}
                          className={styles.featureLink}
                        >
                          Preview ↗
                        </Link>
                      </div>
                    ))}
                  </div>
                )}

                <div
                  style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button
                    variant={isEnrolled ? 'secondary' : 'primary'}
                    onClick={() => toggleEnroll(plan.id)}
                  >
                    {isEnrolled
                      ? '✓ Enrolled (Active in My Plans)'
                      : t('startPlan')}
                  </Button>
                  <button
                    type="button"
                    className={styles.themeBtn}
                    onClick={() =>
                      setExpandedBrowsePlanId((prev) =>
                        prev === plan.id ? null : plan.id,
                      )
                    }
                  >
                    {isExpanded ? 'Collapse' : 'View Readings'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const customContent = (
    <div className={styles.featurePanel} data-testid="plans-custom-wizard">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '12px',
        }}
      >
        <div>
          <h3 className={styles.featurePanelTitle}>
            Create Personal Reading Plan
          </h3>
          <p className={styles.featurePanelDesc} style={{ marginBottom: 0 }}>
            Build a custom sequential schedule generated strictly from the exact
            books you choose.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {[
            { num: 1 as const, label: '1. Select Books' },
            { num: 2 as const, label: '2. Choose Pacing' },
            { num: 3 as const, label: '3. Preview & Create' },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              className={`${styles.tab} ${creatorStep === s.num ? styles.tabActive : ''}`}
              disabled={
                (s.num > 1 && !isStep1Valid) || (s.num === 3 && !isStep2Valid)
              }
              onClick={() => {
                setCreatorError(null);
                setCreatorStep(s.num);
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {creatorError && (
        <div
          role="alert"
          style={{
            padding: '10px 14px',
            borderRadius: '10px',
            marginBottom: '12px',
            backgroundColor: 'rgba(185, 28, 28, 0.1)',
            border: '1px solid rgba(185, 28, 28, 0.45)',
            color: '#991b1b',
            fontSize: '13px',
            fontWeight: 700,
          }}
        >
          {creatorError}
        </div>
      )}

      {/* STEP 1: MULTI-SELECT BOOKS WITH LIVE CHAPTER TOTAL */}
      {creatorStep === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            className={styles.featureCard}
            data-testid="plans-selected-summary"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            <div>
              <strong>
                {selectedBookDetails.length === 0
                  ? 'No books selected yet'
                  : `Selected: ${selectedBookDetails.map((b) => b.name).join(', ')} — ${totalSelectedChapters} chapters`}
              </strong>
            </div>
            {selectedBookDetails.length > 0 && (
              <Button
                variant="ghost"
                size="small"
                data-testid="plans-deselect-all"
                onClick={() => setSelectedBookIds([])}
              >
                Clear Selected
              </Button>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              alignItems: 'center',
            }}
          >
            <input
              type="search"
              className={styles.searchInput}
              style={{ maxWidth: '300px', paddingInlineStart: '16px' }}
              value={bookSearchQuery}
              onChange={(e) => setBookSearchQuery(e.target.value)}
              placeholder="Search books (e.g. Psalms, John, Romans)..."
              aria-label="Filter Bible books for plan"
              data-testid="plans-book-search"
            />
            {(['ALL', 'OT', 'NT'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                className={`${styles.tab} ${bookTestamentFilter === tf ? styles.tabActive : ''}`}
                onClick={() => setBookTestamentFilter(tf)}
              >
                {tf === 'ALL'
                  ? 'All Books'
                  : tf === 'OT'
                    ? 'Old Testament'
                    : 'New Testament'}
              </button>
            ))}
            {visibleSelectableBooks.length > 0 && (
              <button
                type="button"
                className={`${styles.themeBtn} ${visibleSelectableBooks.every((b) => selectedBookIds.includes(b.id)) ? styles.themeBtnActive : ''}`}
                data-testid="plans-select-all-visible"
                onClick={() => {
                  const visibleIds = visibleSelectableBooks.map((b) => b.id);
                  const allVisibleSelected = visibleIds.every((id) =>
                    selectedBookIds.includes(id),
                  );
                  setCreatorError(null);
                  setCreatedBanner(null);
                  if (allVisibleSelected) {
                    const visSet = new Set(visibleIds);
                    setSelectedBookIds((prev) =>
                      prev.filter((id) => !visSet.has(id)),
                    );
                  } else {
                    setSelectedBookIds((prev) =>
                      Array.from(new Set([...prev, ...visibleIds])),
                    );
                  }
                }}
              >
                {visibleSelectableBooks.every((b) =>
                  selectedBookIds.includes(b.id),
                )
                  ? `✓ Deselect Visible (${visibleSelectableBooks.length})`
                  : `Select All Visible (${visibleSelectableBooks.length})`}
              </button>
            )}
          </div>

          {/* Segregated Canonical Category Filter Pills */}
          <div
            style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}
            role="group"
            aria-label="Bible book categories"
            data-testid="plans-category-filters"
          >
            {BOOK_SECTION_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                data-testid={`plans-cat-${cat.id}`}
                className={`${styles.tab} ${bookSectionFilter === cat.id ? styles.tabActive : ''}`}
                onClick={() => setBookSectionFilter(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
              gap: '8px',
              maxHeight: '360px',
              overflowY: 'auto',
              paddingInlineEnd: '4px',
            }}
          >
            {visibleSelectableBooks.map((book) => {
              const checked = selectedBookIds.includes(book.id);
              const label = book.names[locale] || book.names.en;
              return (
                <label
                  key={book.id}
                  data-testid={`plan-book-option-${book.id}`}
                  className={`${styles.featureCard} ${checked ? styles.featureCardActive : ''}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    cursor: 'pointer',
                    padding: '10px 12px',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleBookSelection(book.id)}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: 700, fontSize: '13.5px' }}>
                      {label}
                    </span>
                    <span className={styles.featureMeta}>
                      {book.chaptersCount}{' '}
                      {book.chaptersCount === 1 ? 'chapter' : 'chapters'}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              marginTop: '6px',
            }}
          >
            <Button
              variant="primary"
              disabled={!isStep1Valid}
              onClick={() => {
                if (!isStep1Valid) {
                  setCreatorError('Select at least one book to continue.');
                  return;
                }
                setCreatorError(null);
                setCreatorStep(2);
              }}
            >
              Continue to Pacing →
            </Button>
          </div>
        </div>
      )}

      {/* STEP 2: CHOOSE PACING (CHAPTERS/DAY OR TARGET DURATION) */}
      {creatorStep === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className={styles.featureMeta}>
            Selected:{' '}
            <strong>
              {selectedBookDetails.map((b) => b.name).join(', ')} (
              {totalSelectedChapters} chapters)
            </strong>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              data-testid="pacing-mode-chapters"
              className={`${styles.tab} ${pacingMode === 'chapters' ? styles.tabActive : ''}`}
              onClick={() => {
                setCreatorError(null);
                setPacingMode('chapters');
              }}
            >
              Mode A — Chapters per Day
            </button>
            <button
              type="button"
              data-testid="pacing-mode-duration"
              className={`${styles.tab} ${pacingMode === 'duration' ? styles.tabActive : ''}`}
              onClick={() => {
                setCreatorError(null);
                setPacingMode('duration');
              }}
            >
              Mode B — Target Duration
            </button>
          </div>

          {pacingMode === 'chapters' ? (
            <div className={styles.featureCard}>
              <label
                htmlFor="chapters-per-day-input"
                style={{
                  fontWeight: 700,
                  display: 'block',
                  marginBottom: '6px',
                }}
              >
                Chapters per Day
              </label>
              <input
                id="chapters-per-day-input"
                type="number"
                min={1}
                step={1}
                className={styles.searchInput}
                style={{ maxWidth: '200px', paddingInlineStart: '14px' }}
                value={chaptersPerDayInput}
                onChange={(e) => {
                  setCreatorError(null);
                  setChaptersPerDayInput(e.target.value);
                }}
              />
              <div className={styles.featureMeta} style={{ marginTop: '10px' }}>
                {isStep2Valid ? (
                  <>
                    Estimated schedule:{' '}
                    <strong>{estimatedTotalDays} days</strong> · Est.
                    completion:{' '}
                    <strong>
                      {formatReadableDate(estimatedEndDateIso, locale)}
                    </strong>
                  </>
                ) : (
                  <span style={{ color: '#b91c1c' }}>
                    Enter at least 1 chapter per day.
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div
              className={styles.featureCard}
              style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`${styles.tab} ${durationMethod === 'days' ? styles.tabActive : ''}`}
                  onClick={() => setDurationMethod('days')}
                >
                  Enter Number of Days
                </button>
                <button
                  type="button"
                  className={`${styles.tab} ${durationMethod === 'endDate' ? styles.tabActive : ''}`}
                  onClick={() => setDurationMethod('endDate')}
                >
                  Pick Target End Date
                </button>
              </div>

              {durationMethod === 'days' ? (
                <div>
                  <label
                    htmlFor="target-days-input"
                    style={{
                      fontWeight: 700,
                      display: 'block',
                      marginBottom: '6px',
                    }}
                  >
                    Target Number of Days
                  </label>
                  <input
                    id="target-days-input"
                    type="number"
                    min={1}
                    step={1}
                    className={styles.searchInput}
                    style={{ maxWidth: '200px', paddingInlineStart: '14px' }}
                    value={targetDaysInput}
                    onChange={(e) => {
                      setCreatorError(null);
                      setTargetDaysInput(e.target.value);
                    }}
                  />
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="target-end-date-input"
                    style={{
                      fontWeight: 700,
                      display: 'block',
                      marginBottom: '6px',
                    }}
                  >
                    Target Completion Date (Start:{' '}
                    {formatReadableDate(startDateIso, locale)})
                  </label>
                  <input
                    id="target-end-date-input"
                    type="date"
                    min={startDateIso}
                    className={styles.searchInput}
                    style={{ maxWidth: '240px', paddingInlineStart: '14px' }}
                    value={targetEndDateIso}
                    onChange={(e) => {
                      setCreatorError(null);
                      setTargetEndDateIso(e.target.value);
                    }}
                  />
                </div>
              )}

              <div className={styles.featureMeta}>
                {isStep2Valid ? (
                  <>
                    Required daily pace:{' '}
                    <strong>{effectiveDailyPace} chapters / day</strong> ·
                    Finishes in <strong>{estimatedTotalDays} days</strong> (
                    {formatReadableDate(estimatedEndDateIso, locale)})
                  </>
                ) : (
                  <span style={{ color: '#b91c1c' }}>
                    Duration must be at least 1 day from start date.
                  </span>
                )}
              </div>
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            <Button variant="ghost" onClick={() => setCreatorStep(1)}>
              ← Back to Books
            </Button>
            <Button
              variant="primary"
              disabled={!isStep2Valid}
              onClick={() => {
                if (!isStep2Valid) {
                  setCreatorError(
                    'Please enter a valid pace or duration (>= 1).',
                  );
                  return;
                }
                setCreatorError(null);
                setCreatorStep(3);
              }}
            >
              Preview Plan →
            </Button>
          </div>
        </div>
      )}

      {/* STEP 3: PREVIEW & CONFIRMATION */}
      {creatorStep === 3 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label
              htmlFor="plan-title-input"
              style={{ fontWeight: 700, display: 'block', marginBottom: '6px' }}
            >
              Plan Name (optional)
            </label>
            <input
              id="plan-title-input"
              type="text"
              className={styles.searchInput}
              style={{ maxWidth: '380px', paddingInlineStart: '16px' }}
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder={`${selectedBookDetails[0]?.name || 'Custom'} (${estimatedTotalDays}-Day Plan)`}
            />
          </div>

          <div
            className={styles.featureCard}
            data-testid="plans-preview-summary"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '10px',
            }}
          >
            <div>
              <div className={styles.featureMeta}>Selected Books</div>
              <strong>
                {selectedBookDetails.map((b) => b.name).join(', ')}
              </strong>
            </div>
            <div>
              <div className={styles.featureMeta}>Total Chapters</div>
              <strong>{totalSelectedChapters} chapters</strong>
            </div>
            <div>
              <div className={styles.featureMeta}>Daily Pace</div>
              <strong>
                {effectiveDailyPace} chapters / day ({estimatedTotalDays} days)
              </strong>
            </div>
            <div>
              <div className={styles.featureMeta}>Start → End Date</div>
              <strong>
                {formatReadableDate(startDateIso, locale)} →{' '}
                {formatReadableDate(estimatedEndDateIso, locale)}
              </strong>
            </div>
          </div>

          <div>
            <div
              className={styles.featureMeta}
              style={{ marginBottom: '6px', fontWeight: 700 }}
            >
              Schedule Preview ({previewSchedule.length} days total):
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                maxHeight: '220px',
                overflowY: 'auto',
                paddingInlineEnd: '4px',
              }}
            >
              {previewSchedule.slice(0, 12).map((dayItem) => (
                <div
                  key={dayItem.day}
                  className={styles.featureCard}
                  style={{ padding: '8px 12px' }}
                >
                  <strong>Day {dayItem.day}:</strong> {dayItem.label}
                </div>
              ))}
              {previewSchedule.length > 12 && (
                <div className={styles.featureMeta}>
                  … plus {previewSchedule.length - 12} more days through Day{' '}
                  {previewSchedule.length}:{' '}
                  {previewSchedule[previewSchedule.length - 1]?.label}
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            <Button variant="ghost" onClick={() => setCreatorStep(2)}>
              ← Back to Pacing
            </Button>
            <Button
              variant="primary"
              disabled={!canCreatePlan}
              onClick={handleCreateCustomPlan}
            >
              Create Plan
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <PageHeader title={t('title')} subtitle={tStudyUi('plansSubtitle')} />
      <PageContent>
        <Tabs
          activeTabId={activeTabOverride}
          onTabChange={(id) => setActiveTabOverride(id)}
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
