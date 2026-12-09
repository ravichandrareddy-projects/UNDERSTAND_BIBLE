'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import { BIBLICAL_QA } from '../../../data/study/cultureHistoryQaVideos';
import styles from '../../../components/pages/pages.module.css';

interface SavedStudyQuestion {
  id: string;
  question: string;
  createdAt: string;
}

const QA_NOTES_KEY = 'understand_bible_saved_questions';

export default function QaPage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const tStudy = useTranslations('studyPages');

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [newQuestion, setNewQuestion] = useState('');
  const [savedQuestions, setSavedQuestions] = useState<SavedStudyQuestion[]>(
    [],
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem(QA_NOTES_KEY);
      if (raw) setSavedQuestions(JSON.parse(raw));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(BIBLICAL_QA.map((q) => q.category)))],
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BIBLICAL_QA.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (
        q &&
        !item.question.toLowerCase().includes(q) &&
        !item.shortAnswer.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, category]);

  const handleSaveQuestion = () => {
    const clean = newQuestion.trim();
    if (!clean) return;
    const updated = [
      {
        id: `${Date.now()}`,
        question: clean,
        createdAt: new Date().toLocaleDateString(),
      },
      ...savedQuestions,
    ].slice(0, 30);
    setSavedQuestions(updated);
    setNewQuestion('');
    try {
      localStorage.setItem(QA_NOTES_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <>
      <PageHeader title={tStudy('qaTitle')} subtitle={tStudy('qaSubtitle')} />
      <PageContent>
        <div className={styles.featurePanel} style={{ marginBottom: '20px' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              alignItems: 'center',
            }}
          >
            <input
              type="search"
              className={styles.searchInput}
              style={{ flex: '1 1 280px', maxWidth: '400px' }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (Matthew 1, KJV, Exodus...)"
            />
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`${styles.tab} ${category === c ? styles.tabActive : ''}`}
                  onClick={() => setCategory(c)}
                >
                  {c === 'all' ? 'All Categories' : c}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            marginBottom: '24px',
          }}
        >
          {filtered.map((item) => (
            <div key={item.id} className={styles.featurePanel}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <span className={styles.featureBadge}>{item.category}</span>
                {item.viewsDifferNote && (
                  <span className={styles.featureMeta}>⚖ Views Differ</span>
                )}
              </div>
              <h2
                className={styles.featurePanelTitle}
                style={{ marginTop: '8px', fontSize: '18px' }}
              >
                {item.question}
              </h2>
              <p
                style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  marginTop: '6px',
                  lineHeight: 1.55,
                }}
              >
                {item.shortAnswer}
              </p>
              <p
                style={{
                  fontSize: '13.5px',
                  lineHeight: 1.6,
                  marginTop: '8px',
                  opacity: 0.92,
                }}
              >
                {item.detailedExplanation}
              </p>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  marginTop: '12px',
                }}
              >
                {item.verifiedRefs.map((r) => (
                  <Link
                    key={r.ref}
                    href={`/read?book=${r.bookId}&chapter=${r.chapter}&verse=${r.verse}`}
                    locale={locale}
                    className={styles.featureLink}
                  >
                    Check {r.ref} in Reader ↗
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Local Study Question Notebook */}
        <div className={styles.featurePanel}>
          <h3 className={styles.featurePanelTitle}>
            Personal Study Question Notebook (Saved Locally)
          </h3>
          <p className={styles.featurePanelDesc}>
            Save tough questions from your daily Bible reading to bring to small
            group, pastor discussions, or upcoming editorial Q&amp;A releases.
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input
              type="text"
              className={styles.searchInput}
              style={{ maxWidth: '460px', paddingInlineStart: '16px' }}
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="Write a Scripture question you want to study deeper..."
            />
            <button
              type="button"
              className={`${styles.themeBtn} ${styles.themeBtnActive}`}
              onClick={handleSaveQuestion}
            >
              Save Question Locally
            </button>
          </div>
          {savedQuestions.length > 0 && (
            <div
              style={{
                marginTop: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              {savedQuestions.map((sq) => (
                <div key={sq.id} className={styles.featureCard}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <strong>{sq.question}</strong>
                    <span className={styles.featureMeta}>{sq.createdAt}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </PageContent>
    </>
  );
}
