'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ONBOARDING_LANGUAGES, locales } from '../../../i18n/config';
import type { Locale } from '../../../i18n/config';
import {
  BIBLE_EDITIONS,
  getApprovedEditions,
  DEFAULT_PRIMARY_EDITION,
  DEFAULT_PARALLEL_EDITION,
  formatTraditionLabel,
} from '../../../data/bible/editions';
import type { BibleTradition } from '../../../data/bible/types';
import styles from './onboarding.module.css';

interface OnboardingState {
  interfaceLanguage: string;
  tradition: BibleTradition;
  primaryEditionId: string;
  secondaryEditionId: string | null;
  completedAt?: string;
}

const STORAGE_KEY_ONBOARDING = 'understand_bible_user_onboarding';
const STORAGE_KEY_PREFS = 'understand_bible_reader_prefs';

const STEP_LABELS = [
  'Language',
  'Tradition',
  'Primary',
  'Comparison',
  'Confirm',
];

export default function OnboardingPage() {
  const router = useRouter();
  const params = useParams();
  const currentLocale = (params?.locale as Locale) ?? 'en';

  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [introExiting, setIntroExiting] = useState<boolean>(false);
  const [hasExistingProfile, setHasExistingProfile] = useState<boolean>(false);

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedLanguage, setSelectedLanguage] =
    useState<string>(currentLocale);
  const [selectedTradition, setSelectedTradition] =
    useState<BibleTradition>('protestant');
  const [primaryEditionId, setPrimaryEditionId] = useState<string>(
    DEFAULT_PRIMARY_EDITION,
  );
  const [secondaryEditionId, setSecondaryEditionId] = useState<string | null>(
    DEFAULT_PARALLEL_EDITION,
  );
  const [comparisonEnabled, setComparisonEnabled] = useState<boolean>(true);
  const [languageQuery, setLanguageQuery] = useState<string>('');
  const [showAllLanguages, setShowAllLanguages] = useState<boolean>(false);
  const [traditionQuery, setTraditionQuery] = useState<string>('');
  const [primaryEditionQuery, setPrimaryEditionQuery] = useState<string>('');
  const [comparisonEditionQuery, setComparisonEditionQuery] =
    useState<string>('');

  useEffect(() => {
    try {
      const isRerun =
        new URLSearchParams(window.location.search).get('rerun') === '1';
      const existing = localStorage.getItem(STORAGE_KEY_ONBOARDING);
      if (existing) {
        const parsed = JSON.parse(existing) as Partial<OnboardingState>;
        if (parsed.primaryEditionId) {
          setHasExistingProfile(true);
          if (!isRerun) {
            router.replace(`/${currentLocale}/today`);
          }
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [currentLocale, router]);

  const approvedPrimaryEditions = useMemo(() => {
    const list = getApprovedEditions(selectedTradition);
    if (list.length > 0) return list;
    return getApprovedEditions();
  }, [selectedTradition]);

  const approvedSecondaryEditions = useMemo(() => {
    return getApprovedEditions().filter((e) => e.id !== primaryEditionId);
  }, [primaryEditionId]);

  const filteredLanguages = useMemo(() => {
    const q = languageQuery.trim().toLowerCase();
    if (q) {
      return ONBOARDING_LANGUAGES.filter(
        (lang) =>
          lang.name.toLowerCase().includes(q) ||
          lang.nativeName.toLowerCase().includes(q) ||
          lang.code.toLowerCase().includes(q) ||
          lang.script.toLowerCase().includes(q),
      );
    }
    if (showAllLanguages) {
      return ONBOARDING_LANGUAGES;
    }
    const featuredCodes = new Set(['en', 'te', 'hi', 'ta', selectedLanguage]);
    return ONBOARDING_LANGUAGES.filter((l) => featuredCodes.has(l.code));
  }, [languageQuery, showAllLanguages, selectedLanguage]);

  const filteredPrimaryEditions = useMemo(() => {
    const q = primaryEditionQuery.trim().toLowerCase();
    if (!q) return approvedPrimaryEditions;
    return approvedPrimaryEditions.filter((ed) => {
      const trad = formatTraditionLabel(ed.tradition).toLowerCase();
      return (
        ed.name.toLowerCase().includes(q) ||
        ed.code.toLowerCase().includes(q) ||
        ed.languageName.toLowerCase().includes(q) ||
        ed.language.toLowerCase().includes(q) ||
        trad.includes(q)
      );
    });
  }, [approvedPrimaryEditions, primaryEditionQuery]);

  const filteredSecondaryEditions = useMemo(() => {
    const q = comparisonEditionQuery.trim().toLowerCase();
    if (!q) return approvedSecondaryEditions;
    return approvedSecondaryEditions.filter((ed) => {
      const trad = formatTraditionLabel(ed.tradition).toLowerCase();
      return (
        ed.name.toLowerCase().includes(q) ||
        ed.code.toLowerCase().includes(q) ||
        ed.languageName.toLowerCase().includes(q) ||
        ed.language.toLowerCase().includes(q) ||
        trad.includes(q)
      );
    });
  }, [approvedSecondaryEditions, comparisonEditionQuery]);

  const traditionMatches = useMemo(() => {
    const q = traditionQuery.trim().toLowerCase();
    const match = (terms: string[]) =>
      !q || terms.some((t) => t.toLowerCase().includes(q));
    return {
      protestant: match([
        'protestant',
        '66 books',
        'masoretic',
        'web',
        'bsb',
        'irv',
      ]),
      catholic: match(['catholic', '73 books', 'deuterocanon', 'douay', 'dra']),
      orthodox: match(['eastern orthodox', 'orthodox', 'septuagint']),
    };
  }, [traditionQuery]);

  const handleLanguageSelect = useCallback(
    (langCode: string) => {
      setSelectedLanguage(langCode);
      if (selectedTradition === 'protestant') {
        if (langCode === 'te') {
          setPrimaryEditionId('tel-irv');
          setSecondaryEditionId('eng-web');
        } else if (langCode === 'hi') {
          setPrimaryEditionId('hin-irv');
          setSecondaryEditionId('eng-web');
        } else if (langCode === 'ar') {
          setPrimaryEditionId('ara-svd');
          setSecondaryEditionId('eng-web');
        } else {
          setPrimaryEditionId('eng-web');
        }
      }
    },
    [selectedTradition],
  );

  const handleTraditionSelect = useCallback((tradition: BibleTradition) => {
    setSelectedTradition(tradition);
    if (tradition === 'catholic') {
      setPrimaryEditionId('eng-dra');
    } else {
      setPrimaryEditionId('eng-web');
    }
  }, []);

  const handleBeginSetup = useCallback(() => {
    setIntroExiting(true);
    setTimeout(() => {
      setShowIntro(false);
      setIntroExiting(false);
    }, 420);
  }, []);

  const handleNext = useCallback(() => {
    if (currentStep < 5) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentStep]);

  const handleBack = useCallback(() => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentStep]);

  const handleFinish = useCallback(() => {
    const finalPreferences: OnboardingState = {
      interfaceLanguage: selectedLanguage,
      tradition: selectedTradition,
      primaryEditionId,
      secondaryEditionId: comparisonEnabled ? secondaryEditionId : null,
      completedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(
        STORAGE_KEY_ONBOARDING,
        JSON.stringify(finalPreferences),
      );
      document.cookie =
        'ub_onboarded=1; path=/; max-age=31536000; SameSite=Lax';

      const existingPrefs = localStorage.getItem(STORAGE_KEY_PREFS);
      const parsed = existingPrefs ? JSON.parse(existingPrefs) : {};
      localStorage.setItem(
        STORAGE_KEY_PREFS,
        JSON.stringify({
          ...parsed,
          primaryEditionId,
          secondaryEditionId: comparisonEnabled ? secondaryEditionId : null,
          tradition: selectedTradition,
          interfaceLanguage: selectedLanguage,
        }),
      );
    } catch {
      // Ignore localStorage errors
    }

    const supportedTarget = (locales as readonly string[]).includes(
      selectedLanguage,
    )
      ? selectedLanguage
      : 'en';
    router.push(
      `/${supportedTarget}/read?openWithAnimation=true&book=GEN&chapter=1&verse=1`,
    );
  }, [
    selectedLanguage,
    selectedTradition,
    primaryEditionId,
    secondaryEditionId,
    comparisonEnabled,
    router,
  ]);

  const handleSkipQuickStart = useCallback(() => {
    handleFinish();
  }, [handleFinish]);

  return (
    <div className={styles.pageShell}>
      {/* Animated volumetric smoke layers + luminous fog behind liquid glass */}
      <div className={styles.smokeBackdrop} aria-hidden="true">
        <div className={styles.smokePlumeEmerald} />
        <div className={styles.smokePlumeGold} />
        <div className={styles.smokePlumeWhite} />
        <div className={styles.smokeRibbonMist} />
        {showIntro && <div className={styles.smokeCenterHalo} />}
        <div className={styles.smokeMotes}>
          <span
            className={styles.smokeMote}
            style={{ left: '18%', top: '76%', animationDelay: '0s' }}
          />
          <span
            className={styles.smokeMote}
            style={{ left: '36%', top: '82%', animationDelay: '2.1s' }}
          />
          <span
            className={styles.smokeMote}
            style={{ left: '54%', top: '72%', animationDelay: '4.3s' }}
          />
          <span
            className={styles.smokeMote}
            style={{ left: '72%', top: '80%', animationDelay: '1.4s' }}
          />
          <span
            className={styles.smokeMote}
            style={{ left: '84%', top: '68%', animationDelay: '5.5s' }}
          />
        </div>
      </div>

      {/* =========================================================
          ANIMATED LIQUID GLASS INTRO SCREEN
          ========================================================= */}
      {showIntro ? (
        <div
          className={`${styles.introViewport} ${introExiting ? styles.introExiting : ''}`}
        >
          <div className={styles.introCard}>
            <div className={styles.introOrbitStage} aria-hidden="true">
              <div className={styles.introOrbitOuter} />
              <div className={styles.introOrbitInner} />
              <div className={styles.introMedallion}>
                <svg
                  width="46"
                  height="38"
                  viewBox="0 0 48 38"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M24 7C19 3 9 3 3 5V32C9 30 19 30 24 34C29 30 39 30 45 32V5C39 3 29 3 24 7Z"
                    stroke="#F4D898"
                    strokeWidth="2.2"
                    fill="rgba(255,255,255,0.08)"
                  />
                  <path d="M24 7V34" stroke="#F4D898" strokeWidth="2.2" />
                  <path
                    d="M14 11V21M10 14H18"
                    stroke="#FFFFFF"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            <h1 className={styles.introTitle}>Understand Bible</h1>
            <p className={styles.introSubtitle}>
              Your Journey Into Scripture Begins Here
            </p>

            <div className={styles.introVersePill}>
              <p className={styles.introVerseQuote}>
                “The light shines in the darkness, and the darkness hasn’t
                overcome it.”
              </p>
              <div className={styles.introVerseRef}>
                John 1:5 · World English Bible
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                gap: '0.75rem',
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              <button
                type="button"
                className={styles.introBeginBtn}
                onClick={handleSkipQuickStart}
              >
                <span>Open Bible Immediately</span>
                <span aria-hidden="true">📖</span>
              </button>
              <button
                type="button"
                className={styles.glassBtnGhost}
                onClick={handleBeginSetup}
              >
                <span>Customize Setup (5 Steps) →</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* =========================================================
           STEP-BASED LIQUID GLASS SETUP
           ========================================================= */
        <div className={styles.onboardingContainer}>
          <div className={styles.brandTopBar}>
            <div className={styles.brandBadge}>
              <svg
                width="20"
                height="16"
                viewBox="0 0 48 38"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M24 7C19 3 9 3 3 5V32C9 30 19 30 24 34C29 30 39 30 45 32V5C39 3 29 3 24 7Z"
                  stroke="#E5C178"
                  strokeWidth="3"
                />
                <path d="M24 7V34" stroke="#E5C178" strokeWidth="3" />
              </svg>
              <span>UNDERSTAND BIBLE</span>
            </div>

            <div
              style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}
            >
              <button
                type="button"
                className={styles.returnHomeBtn}
                onClick={handleSkipQuickStart}
              >
                Skip Setup · Open Bible →
              </button>
              {hasExistingProfile && (
                <button
                  type="button"
                  className={styles.returnHomeBtn}
                  onClick={() => router.push(`/${currentLocale}/today`)}
                >
                  Back to Home →
                </button>
              )}
            </div>
          </div>

          {/* 5-Step Progress Bar */}
          <div
            className={styles.stepProgress}
            role="progressbar"
            aria-valuenow={currentStep}
            aria-valuemin={1}
            aria-valuemax={5}
          >
            {[1, 2, 3, 4, 5].map((step) => {
              const isCompleted = step < currentStep;
              const isActive = step === currentStep;
              return (
                <div key={step} className={styles.stepDotItem}>
                  <button
                    type="button"
                    className={styles.stepDotBtn}
                    disabled={step > currentStep}
                    onClick={() => {
                      if (step <= currentStep) setCurrentStep(step);
                    }}
                    aria-label={`Step ${step}: ${STEP_LABELS[step - 1]}`}
                  >
                    <span
                      className={`${styles.stepDot} ${isActive ? styles.stepDotActive : ''} ${isCompleted ? styles.stepDotCompleted : ''}`}
                    >
                      {isCompleted ? '✓' : step}
                    </span>
                    <span
                      className={`${styles.stepLabel} ${isActive ? styles.stepLabelActive : ''}`}
                    >
                      {STEP_LABELS[step - 1]}
                    </span>
                  </button>
                  {step < 5 && (
                    <div
                      className={`${styles.stepDivider} ${step < currentStep ? styles.stepDividerActive : ''}`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div key={currentStep} className={styles.stepStage}>
            {/* STEP 1: INTERFACE LANGUAGE (14 Proposed Languages) */}
            {currentStep === 1 && (
              <section aria-labelledby="step1-title">
                <div className={styles.stepHeader}>
                  <h1 id="step1-title" className={styles.stepTitle}>
                    Select Your Interface Language
                  </h1>
                  <p className={styles.stepSubtitle}>
                    Choose the language you prefer for navigation, headings, and
                    menus. You can switch between translations and interface
                    languages at any time.
                  </p>
                </div>

                <div className={styles.searchBarRow}>
                  <div className={styles.searchInputWrap}>
                    <input
                      type="search"
                      value={languageQuery}
                      onChange={(e) => setLanguageQuery(e.target.value)}
                      placeholder="Search language (e.g. Telugu, English, Hindi, Spanish)..."
                      aria-label="Search interface language"
                      data-testid="onboarding-language-search"
                      className={styles.searchInput}
                    />
                    {languageQuery && (
                      <button
                        type="button"
                        className={styles.searchClearBtn}
                        onClick={() => setLanguageQuery('')}
                        aria-label="Clear language search"
                      >
                        &times;
                      </button>
                    )}
                  </div>
                  {!languageQuery && (
                    <button
                      type="button"
                      className={styles.searchToggleAllBtn}
                      onClick={() => setShowAllLanguages((v) => !v)}
                    >
                      {showAllLanguages
                        ? 'Show Featured'
                        : `Show All (${ONBOARDING_LANGUAGES.length})`}
                    </button>
                  )}
                </div>

                <div className={`${styles.optionGrid} ${styles.optionGrid4}`}>
                  {filteredLanguages.map((lang) => {
                    const isSelected = selectedLanguage === lang.code;
                    return (
                      <div
                        key={lang.code}
                        className={`${styles.optionCard} ${isSelected ? styles.optionCardActive : ''}`}
                        onClick={() => handleLanguageSelect(lang.code)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleLanguageSelect(lang.code);
                          }
                        }}
                        aria-pressed={isSelected}
                      >
                        <div className={styles.optionCardHeader}>
                          <span className={styles.optionName}>
                            {lang.nativeName}
                          </span>
                          {isSelected && (
                            <span className={styles.checkIndicator}>✓</span>
                          )}
                        </div>
                        <span className={styles.optionSubname}>
                          {lang.name}
                        </span>
                        <p className={styles.optionDesc}>
                          Script: {lang.script} · {lang.sampleGreeting}
                        </p>
                        <span className={styles.badgePill}>
                          {lang.routingSupported
                            ? 'Full System'
                            : 'Text Enabled'}
                        </span>
                      </div>
                    );
                  })}
                </div>
                {filteredLanguages.length === 0 && (
                  <p className={styles.searchEmptyNote}>
                    No languages matched &ldquo;{languageQuery}&rdquo;.
                  </p>
                )}
              </section>
            )}

            {/* STEP 2: BIBLE TRADITION & CANON SELECTION */}
            {currentStep === 2 && (
              <section aria-labelledby="step2-title">
                <div className={styles.stepHeader}>
                  <h1 id="step2-title" className={styles.stepTitle}>
                    Choose Bible Tradition & Canon
                  </h1>
                  <p className={styles.stepSubtitle}>
                    Understand Bible respects distinct canonical traditions.
                    Different historical traditions include varying book
                    collections and arrangements.
                  </p>
                </div>

                <div className={styles.calloutNote}>
                  <strong>Canonical Transparency Notice:</strong> Book
                  availability varies by tradition and edition. For example,
                  Catholic editions include 73 books (with Tobit, Judith,
                  Wisdom, Sirach, Baruch, 1 & 2 Maccabees), whereas Protestant
                  editions contain 66 books. You can change this at any time in
                  Settings.
                </div>

                <div className={styles.searchBarRow}>
                  <div className={styles.searchInputWrap}>
                    <input
                      type="search"
                      value={traditionQuery}
                      onChange={(e) => setTraditionQuery(e.target.value)}
                      placeholder="Search tradition (Protestant, Catholic, Eastern Orthodox)..."
                      aria-label="Search Bible tradition"
                      data-testid="onboarding-tradition-search"
                      className={styles.searchInput}
                    />
                    {traditionQuery && (
                      <button
                        type="button"
                        className={styles.searchClearBtn}
                        onClick={() => setTraditionQuery('')}
                        aria-label="Clear tradition search"
                      >
                        &times;
                      </button>
                    )}
                  </div>
                </div>

                <div className={`${styles.optionGrid} ${styles.optionGrid3}`}>
                  {traditionMatches.protestant && (
                    <div
                      className={`${styles.optionCard} ${selectedTradition === 'protestant' ? styles.optionCardActive : ''}`}
                      onClick={() => handleTraditionSelect('protestant')}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleTraditionSelect('protestant');
                        }
                      }}
                      aria-pressed={selectedTradition === 'protestant'}
                    >
                      <div className={styles.optionCardHeader}>
                        <span className={styles.optionName}>
                          Protestant Tradition
                        </span>
                        {selectedTradition === 'protestant' && (
                          <span className={styles.checkIndicator}>✓</span>
                        )}
                      </div>
                      <span className={styles.optionSubname}>
                        Masoretic Old &amp; New Testament
                      </span>
                      <p className={styles.optionDesc}>
                        Includes World English Bible, Berean Standard Bible, and
                        IRV regional editions.
                      </p>
                      <span className={styles.badgePill}>Protestant</span>
                    </div>
                  )}

                  {traditionMatches.catholic && (
                    <div
                      className={`${styles.optionCard} ${selectedTradition === 'catholic' ? styles.optionCardActive : ''}`}
                      onClick={() => handleTraditionSelect('catholic')}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleTraditionSelect('catholic');
                        }
                      }}
                      aria-pressed={selectedTradition === 'catholic'}
                    >
                      <div className={styles.optionCardHeader}>
                        <span className={styles.optionName}>
                          Catholic Tradition
                        </span>
                        {selectedTradition === 'catholic' && (
                          <span className={styles.checkIndicator}>✓</span>
                        )}
                      </div>
                      <span className={styles.optionSubname}>
                        Includes Deuterocanonical Books
                      </span>
                      <p className={styles.optionDesc}>
                        Includes Tobit, Judith, Wisdom, Sirach, Baruch, and 1
                        &amp; 2 Maccabees (Douay-Rheims American 1899).
                      </p>
                      <span className={styles.badgePill}>Catholic</span>
                    </div>
                  )}

                  {traditionMatches.orthodox && (
                    <div
                      className={`${styles.optionCard} ${selectedTradition === 'orthodox' ? styles.optionCardActive : ''}`}
                      onClick={() => handleTraditionSelect('orthodox')}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleTraditionSelect('orthodox');
                        }
                      }}
                      aria-pressed={selectedTradition === 'orthodox'}
                    >
                      <div className={styles.optionCardHeader}>
                        <span className={styles.optionName}>
                          Eastern Orthodox
                        </span>
                        {selectedTradition === 'orthodox' && (
                          <span className={styles.checkIndicator}>✓</span>
                        )}
                      </div>
                      <span className={styles.optionSubname}>
                        Septuagint Canon Profile
                      </span>
                      <p className={styles.optionDesc}>
                        Historical Eastern Christian biblical canon
                        incorporating Septuagint texts (3 Maccabees, Psalm 151,
                        Prayer of Manasseh).
                      </p>
                      <span className={styles.badgePill}>Eastern Orthodox</span>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* STEP 3: PRIMARY BIBLE EDITION SELECTION */}
            {currentStep === 3 && (
              <section aria-labelledby="step3-title">
                <div className={styles.stepHeader}>
                  <h1 id="step3-title" className={styles.stepTitle}>
                    Select Primary Bible Edition
                  </h1>
                  <p className={styles.stepSubtitle}>
                    This edition will serve as your default Scripture text
                    throughout the reader, daily words, and verse study. Showing
                    only verified approved editions.
                  </p>
                </div>

                <div className={styles.calloutNote}>
                  <strong>Licensing & Rights Policy (G-LIC-1):</strong>{' '}
                  Scripture texts are imported strictly verbatim from official
                  approved sources. King James Version (KJV) is undergoing
                  rights confirmation with publisher Crown copyright controls
                  and is not displayed as available for initial selection.
                </div>

                <div className={styles.searchBarRow}>
                  <div className={styles.searchInputWrap}>
                    <input
                      type="search"
                      value={primaryEditionQuery}
                      onChange={(e) => setPrimaryEditionQuery(e.target.value)}
                      placeholder="Search primary Bible edition, language, or denomination..."
                      aria-label="Search primary Bible edition"
                      data-testid="onboarding-primary-search"
                      className={styles.searchInput}
                    />
                    {primaryEditionQuery && (
                      <button
                        type="button"
                        className={styles.searchClearBtn}
                        onClick={() => setPrimaryEditionQuery('')}
                        aria-label="Clear primary edition search"
                      >
                        &times;
                      </button>
                    )}
                  </div>
                </div>

                <div className={`${styles.optionGrid} ${styles.optionGrid2}`}>
                  {filteredPrimaryEditions.map((edition) => {
                    const isSelected = primaryEditionId === edition.id;
                    const traditionLabel = formatTraditionLabel(
                      edition.tradition,
                    );
                    return (
                      <div
                        key={edition.id}
                        className={`${styles.optionCard} ${isSelected ? styles.optionCardActive : ''}`}
                        onClick={() => setPrimaryEditionId(edition.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setPrimaryEditionId(edition.id);
                          }
                        }}
                        aria-pressed={isSelected}
                      >
                        <div className={styles.optionCardHeader}>
                          <span className={styles.optionName}>
                            {edition.name}
                          </span>
                          {isSelected && (
                            <span className={styles.checkIndicator}>✓</span>
                          )}
                        </div>
                        <span className={styles.optionSubname}>
                          {edition.code} · {edition.languageName}
                        </span>
                        <p className={styles.optionDesc}>
                          {traditionLabel} Tradition
                          {edition.year ? ` · ${edition.year}` : ''}
                        </p>
                        <span className={styles.badgePill}>
                          {traditionLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>
                {filteredPrimaryEditions.length === 0 && (
                  <p className={styles.searchEmptyNote}>
                    No Bible editions matched &ldquo;{primaryEditionQuery}
                    &rdquo;.
                  </p>
                )}
              </section>
            )}

            {/* STEP 4: Optional Secondary Comparison EDITION SELECTION */}
            {currentStep === 4 && (
              <section aria-labelledby="step4-title">
                <div className={styles.stepHeader}>
                  <h1 id="step4-title" className={styles.stepTitle}>
                    Choose Comparative Reading Edition
                  </h1>
                  <p className={styles.stepSubtitle}>
                    Understand Bible supports side-by-side reading on desktop
                    and stacked comparative comparison on mobile. Select an
                    optional secondary edition (e.g. English + Telugu).
                  </p>
                </div>

                <div className={styles.toggleGroup}>
                  <button
                    type="button"
                    className={`${styles.glassToggleBtn} ${comparisonEnabled ? styles.glassToggleActive : ''}`}
                    onClick={() => setComparisonEnabled(true)}
                  >
                    Enable Parallel Comparison
                  </button>
                  <button
                    type="button"
                    className={`${styles.glassToggleBtn} ${!comparisonEnabled ? styles.glassToggleActive : ''}`}
                    onClick={() => setComparisonEnabled(false)}
                  >
                    Single Translation Only
                  </button>
                </div>

                {comparisonEnabled && (
                  <>
                    <div className={styles.searchBarRow}>
                      <div className={styles.searchInputWrap}>
                        <input
                          type="search"
                          value={comparisonEditionQuery}
                          onChange={(e) =>
                            setComparisonEditionQuery(e.target.value)
                          }
                          placeholder="Search comparison Bible edition, language, or denomination..."
                          aria-label="Search comparison Bible edition"
                          data-testid="onboarding-comparison-search"
                          className={styles.searchInput}
                        />
                        {comparisonEditionQuery && (
                          <button
                            type="button"
                            className={styles.searchClearBtn}
                            onClick={() => setComparisonEditionQuery('')}
                            aria-label="Clear comparison edition search"
                          >
                            &times;
                          </button>
                        )}
                      </div>
                    </div>

                    <div
                      className={`${styles.optionGrid} ${styles.optionGrid2}`}
                    >
                      {filteredSecondaryEditions.map((edition) => {
                        const isSelected = secondaryEditionId === edition.id;
                        const traditionLabel = formatTraditionLabel(
                          edition.tradition,
                        );
                        return (
                          <div
                            key={edition.id}
                            className={`${styles.optionCard} ${isSelected ? styles.optionCardActive : ''}`}
                            onClick={() => setSecondaryEditionId(edition.id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSecondaryEditionId(edition.id);
                              }
                            }}
                            aria-pressed={isSelected}
                          >
                            <div className={styles.optionCardHeader}>
                              <span className={styles.optionName}>
                                {edition.name}
                              </span>
                              {isSelected && (
                                <span className={styles.checkIndicator}>✓</span>
                              )}
                            </div>
                            <span className={styles.optionSubname}>
                              {edition.code} · {edition.languageName}
                            </span>
                            <p className={styles.optionDesc}>
                              {traditionLabel} Tradition
                              {edition.year ? ` · ${edition.year}` : ''}
                            </p>
                            <span className={styles.badgePill}>
                              {traditionLabel} · Comparative
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    {filteredSecondaryEditions.length === 0 && (
                      <p className={styles.searchEmptyNote}>
                        No comparison editions matched &ldquo;
                        {comparisonEditionQuery}&rdquo;.
                      </p>
                    )}
                  </>
                )}
              </section>
            )}

            {/* STEP 5: CONFIRM PREFERENCES */}
            {currentStep === 5 && (
              <section aria-labelledby="step5-title">
                <div className={styles.stepHeader}>
                  <h1 id="step5-title" className={styles.stepTitle}>
                    Confirm Your Preferences
                  </h1>
                  <p className={styles.stepSubtitle}>
                    Review your customized reading setup. You can adjust your
                    translations, canon tradition, and interface language at any
                    time in Settings or the reader.
                  </p>
                </div>

                <div className={styles.summaryBox}>
                  <h3 className={styles.summaryTitle}>
                    Your Reading Configuration
                  </h3>
                  <p className={styles.summaryDesc}>
                    Preferences are stored locally for immediate
                    distraction-free reading — zero predefined progress or
                    constraints added.
                  </p>

                  <div className={styles.summaryGrid}>
                    <div className={styles.summaryItem}>
                      <div className={styles.summaryItemLabel}>
                        Interface Language
                      </div>
                      <div className={styles.summaryItemValue}>
                        {ONBOARDING_LANGUAGES.find(
                          (l) => l.code === selectedLanguage,
                        )?.name ?? selectedLanguage}
                      </div>
                    </div>

                    <div className={styles.summaryItem}>
                      <div className={styles.summaryItemLabel}>
                        Bible Tradition
                      </div>
                      <div className={styles.summaryItemValue}>
                        {formatTraditionLabel(selectedTradition)}
                      </div>
                    </div>

                    <div className={styles.summaryItem}>
                      <div className={styles.summaryItemLabel}>
                        Primary Translation
                      </div>
                      <div className={styles.summaryItemValue}>
                        {BIBLE_EDITIONS.find((e) => e.id === primaryEditionId)
                          ?.name ?? primaryEditionId}
                      </div>
                    </div>

                    <div className={styles.summaryItem}>
                      <div className={styles.summaryItemLabel}>
                        Comparative Translation
                      </div>
                      <div className={styles.summaryItemValue}>
                        {comparisonEnabled && secondaryEditionId
                          ? (BIBLE_EDITIONS.find(
                              (e) => e.id === secondaryEditionId,
                            )?.name ?? secondaryEditionId)
                          : 'Single Translation Mode'}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Navigation Row */}
          <div className={styles.navRow}>
            <div>
              {currentStep > 1 && (
                <button
                  type="button"
                  className={styles.glassBtnGhost}
                  onClick={handleBack}
                >
                  ← Back
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {currentStep < 5 ? (
                <button
                  type="button"
                  className={styles.glassBtnPrimary}
                  onClick={handleNext}
                >
                  Continue →
                </button>
              ) : (
                <button
                  type="button"
                  className={styles.glassBtnPrimary}
                  onClick={handleFinish}
                >
                  Enter Understand Bible 📖
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
