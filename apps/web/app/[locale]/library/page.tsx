'use client';

import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import { Tabs } from '../../../components/ui/Tabs';
import catalogData from '../../../data/study/licensedCatalog.generated.json';
import styles from '../../../components/pages/pages.module.css';

const PERMISSION_OUTREACH_TEMPLATE = `Subject: Non-Commercial Verbatim Digital Bible App Permission Request — Understand Bible

Dear Permissions Team,

We are developing Understand Bible, a free Bible reading and study application (Web, Windows/macOS/Linux Desktop via Tauri, and Mobile).

To respect every publisher’s stewardship strictly:
1. All Scripture is displayed verbatim from approved sources (never altered or AI-reconstructed).
2. We enforce an automated technical rights gate separating display, offline storage, search indexing, AI explanations, and speech synthesis — defaulting to OFF unless explicitly granted.
3. Full edition copyright notices, source attributions, and clickable links are permanently rendered on every chapter and shared verse.

Could you share your standard digital display / API licensing terms for inclusion?

Warm regards,
Understand Bible Project`;

export default function LibraryPage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const tStudy = useTranslations('studyPages');

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [copiedLetter, setCopiedLetter] = useState(false);

  const filteredEditions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalogData.editions.filter((ed) => {
      if (statusFilter !== 'all' && ed.classification !== statusFilter)
        return false;
      if (
        q &&
        !ed.name.toLowerCase().includes(q) &&
        !ed.language.toLowerCase().includes(q) &&
        !ed.editionId.toLowerCase().includes(q) &&
        !(ed.publisher || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, statusFilter]);

  const collectionContent = (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)',
      }}
    >
      {/* Status Banner */}
      <div className={styles.disclaimerBanner}>
        <strong>How Licensed Bibles work:</strong> We currently have{' '}
        <strong>5 verified open editions loaded right now</strong> (WEB, BSB,
        DRA 73-book, Telugu IRV, Hindi IRV). The remaining editions listed below
        are our <strong>collection roadmap</strong> — we will collect and add
        each one after verifying its publisher licence permission (G-LIC-1
        default deny).
      </div>

      {/* Summary Counters */}
      <div className={`${styles.grid} ${styles.grid4}`}>
        <div className={styles.featureCard}>
          <div className={styles.featureMeta}>COLLECTED &amp; LOADED NOW</div>
          <strong style={{ fontSize: '24px' }}>5 Verified</strong>
          <div className={styles.featureDesc}>
            WEB, BSB, DRA (73), Telugu IRV, Hindi IRV — ready to read
          </div>
        </div>
        <div className={styles.featureCard}>
          <div className={styles.featureMeta}>TO COLLECT NEXT (CATALOGUED)</div>
          <strong style={{ fontSize: '24px' }}>
            {catalogData.summary.totalRecords.toLocaleString()}
          </strong>
          <div className={styles.featureDesc}>
            Tracked across {catalogData.summary.totalLanguages.toLocaleString()}{' '}
            ISO language codes
          </div>
        </div>
        <div className={styles.featureCard}>
          <div className={styles.featureMeta}>PUBLISHER PERMISSION TRACK</div>
          <strong style={{ fontSize: '24px' }}>
            {catalogData.summary.byClassification['PERMISSION REQUIRED']}
          </strong>
          <div className={styles.featureDesc}>
            BSI O.V., POC, NIV, ESV API, NLT, NKJV, NASB
          </div>
        </div>
        <div className={styles.featureCard}>
          <div className={styles.featureMeta}>G-LIC-1 TERRITORIAL HOLD</div>
          <strong style={{ fontSize: '24px' }}>
            {catalogData.summary.byClassification['NOT APPROVED']}
          </strong>
          <div className={styles.featureDesc}>
            Includes KJV UK Crown review &amp; NABRE closed notice
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.featurePanel}>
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
            placeholder="Filter by language, version, publisher..."
          />
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {[
              'all',
              'APPROVED FOR INGESTION',
              'APPROVED WITH CONDITIONS',
              'PERMISSION REQUIRED',
              'RESEARCH REQUIRED',
              'NOT APPROVED',
            ].map((st) => (
              <button
                key={st}
                type="button"
                className={`${styles.tab} ${statusFilter === st ? styles.tabActive : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st === 'all' ? 'All Priority Editions' : st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Edition Cards */}
      <div className={`${styles.grid} ${styles.grid2}`}>
        {filteredEditions.map((ed) => {
          const isApproved =
            ed.classification === 'APPROVED FOR INGESTION' ||
            ed.classification === 'APPROVED WITH CONDITIONS';
          return (
            <div
              key={`${ed.editionId}_${ed.name}`}
              className={`${styles.featurePanel} ${isApproved ? styles.featureCardActive : ''}`}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '6px',
                }}
              >
                <span className={styles.featureBadge}>
                  {ed.language} ({ed.languageCode}) ·{' '}
                  {ed.bookCounts || 'Canon unverified'}
                </span>
                <span className={styles.featureBadge}>{ed.classification}</span>
              </div>
              <h3
                className={styles.featurePanelTitle}
                style={{ marginTop: '8px', marginBottom: '4px' }}
              >
                {ed.name}
              </h3>
              <div className={styles.featureMeta}>
                ID: {ed.projectId || ed.editionId} · {ed.publisher}
              </div>
              <p
                style={{
                  fontSize: '12.5px',
                  marginTop: '6px',
                  lineHeight: 1.5,
                }}
              >
                <strong>Licence:</strong> {ed.licence}
              </p>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '6px',
                  marginTop: '8px',
                }}
              >
                <span className={styles.featureBadge}>
                  Host: {ed.actions.host}
                </span>
                <span className={styles.featureBadge}>
                  Offline: {ed.actions.offline}
                </span>
                <span className={styles.featureBadge}>
                  TTS Audio: {ed.actions.tts}
                </span>
                <span className={styles.featureBadge}>
                  External AI: {ed.actions.externalAi}
                </span>
              </div>
              {ed.limitations && (
                <p
                  style={{
                    fontSize: '11.5px',
                    color: 'var(--color-text-secondary)',
                    marginTop: '8px',
                  }}
                >
                  {ed.limitations}
                </p>
              )}
              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                  marginTop: '10px',
                  flexWrap: 'wrap',
                }}
              >
                {isApproved && ed.projectId && (
                  <Link
                    href={`/read?book=GEN&chapter=1&edition=${ed.projectId}`}
                    locale={locale}
                    className={styles.featureLink}
                  >
                    Read in Active Library ↗
                  </Link>
                )}
                {ed.evidenceUrl && (
                  <a
                    href={ed.evidenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.featureLink}
                  >
                    Verify Source Notice ↗
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const collectionPlaybookContent = (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)',
      }}
    >
      <div className={styles.featurePanel}>
        <h3 className={styles.featurePanelTitle}>
          3-Tier Strategy to Expand Licensed Bible Versions Safely
        </h3>
        <div
          className={`${styles.grid} ${styles.grid3}`}
          style={{ marginTop: '12px' }}
        >
          <div className={styles.featureCard}>
            <div className={styles.featureCardTitle}>
              Tier 1: Open Offline Expansion
            </div>
            <div className={styles.featureMeta}>
              Weeks 1–3 · Direct USFM Ingestion
            </div>
            <p className={styles.featureDesc}>
              Verify live G-LIC-1 hashes and ingest Public Domain &amp; CC texts
              already tracked in the 1,590-record CSV: ASV 1901, YLT, Darby,
              WEB+DC, Brenton LXX, WLC, Greek NT,
              Tamil/Kannada/Malayalam/Bengali/Marathi IRVs, Malayalam 1910,
              Biblica Open Hindi/Arabic, Louis Segond 1910, Luther 1912, CUV.
            </p>
          </div>
          <div className={styles.featureCard}>
            <div className={styles.featureCardTitle}>
              Tier 2: API Display Adapter
            </div>
            <div className={styles.featureMeta}>
              Display-Only · Zero Local AI/Storage
            </div>
            <p className={styles.featureDesc}>
              For modern copyrighted English versions (ESV, NKJV, NLT, CEV,
              NET), route live chapter reads through Crossway ESV API, API.Bible
              (ABS FUMS), and NET Bible API with required copyright footers and
              cache TTL caps. Requires finalizing D-001 (non-commercial) first.
            </p>
          </div>
          <div className={styles.featureCard}>
            <div className={styles.featureCardTitle}>
              Tier 3: Written Publisher Agreements
            </div>
            <div className={styles.featureMeta}>Priority Outreach Sequence</div>
            <p className={styles.featureDesc}>
              High-demand regional heritage Bibles: (1) Bible Society of India
              Telugu/Tamil/Hindi/Malayalam O.V., (2) KCBC/POC Malayalam Catholic
              2025, (3) Cambridge UK KJV scope, (4) Biblica NIV, Tyndale NLT,
              Lockman NASB, Ignatius RSV-2CE.
            </p>
          </div>
        </div>
      </div>

      <div className={styles.featurePanel}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <h3 className={styles.featurePanelTitle} style={{ margin: 0 }}>
            Ready-to-Send Publisher Permission Request Letter
          </h3>
          <button
            type="button"
            className={`${styles.themeBtn} ${styles.themeBtnActive}`}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  PERMISSION_OUTREACH_TEMPLATE,
                );
                setCopiedLetter(true);
                setTimeout(() => setCopiedLetter(false), 2000);
              } catch {
                // Ignore clipboard errors
              }
            }}
          >
            {copiedLetter ? '✓ Letter Copied' : '📋 Copy Letter Template'}
          </button>
        </div>
        <pre
          style={{
            marginTop: '12px',
            padding: '14px',
            borderRadius: '10px',
            background: 'rgba(197, 161, 90, 0.08)',
            border: '1px solid var(--color-border)',
            whiteSpace: 'pre-wrap',
            fontSize: '12.5px',
            lineHeight: 1.55,
            fontFamily: 'var(--font-sans)',
          }}
        >
          {PERMISSION_OUTREACH_TEMPLATE}
        </pre>
      </div>
    </div>
  );

  return (
    <>
      <PageHeader
        title={tStudy('libraryTitle')}
        subtitle={tStudy('librarySubtitle')}
      />
      <PageContent>
        <Tabs
          tabs={[
            {
              id: 'catalog',
              label: `Catalogue & Rights Matrix (${filteredEditions.length})`,
              content: collectionContent,
            },
            {
              id: 'playbook',
              label: 'Collection Roadmap & Outreach',
              content: collectionPlaybookContent,
            },
          ]}
        />
      </PageContent>
    </>
  );
}
