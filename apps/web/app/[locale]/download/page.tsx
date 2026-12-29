'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import { isTauriNative } from '../../../lib/platform/tauriBridge';
import styles from '../../../components/pages/pages.module.css';

export default function DownloadPage() {
  const params = useParams();
  const router = useRouter();
  const locale = (params?.locale as Locale) ?? 'en';
  const [runningInTauri, setRunningInTauri] = useState(
    process.env.NEXT_PUBLIC_IS_TAURI === '1',
  );

  useEffect(() => {
    const inTauri = process.env.NEXT_PUBLIC_IS_TAURI === '1' || isTauriNative();
    setRunningInTauri(inTauri);
    if (inTauri) {
      router.replace(`/${locale}/today`);
    }
  }, [locale, router]);

  if (runningInTauri) {
    return null;
  }

  return (
    <>
      <PageHeader
        title="Download Understand Bible"
        subtitle="Direct standalone Windows desktop application powered by Rust & Tauri v2."
        backHref="/settings"
        backLabel="Back to Settings"
      />
      <PageContent>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            maxWidth: '46rem',
          }}
        >
          <section className={styles.featurePanel}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: '10px',
              }}
            >
              <h2 className={styles.featurePanelTitle} style={{ margin: 0 }}>
                ⚡ Understand Bible for Windows (.exe)
              </h2>
              <span className={styles.featureBadge}>v0.1.0 · x64 · ~36 MB</span>
            </div>

            <p className={styles.featurePanelDesc}>
              Fast, lightweight native Windows app built with Rust &amp; Tauri
              v2. Includes offline Scripture, fast maps with zigzag travel
              animations, voice jump, Audio Bible, daily desktop wallpapers, and
              the always-on-top Daily Verse widget.
            </p>

            <div
              style={{
                display: 'flex',
                gap: '12px',
                flexWrap: 'wrap',
                alignItems: 'center',
              }}
            >
              <a
                href="/downloads/UnderstandBible.exe"
                download="UnderstandBible.exe"
                className={`${styles.themeBtn} ${styles.themeBtnActive}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 22px',
                  fontSize: '15px',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
                data-testid="direct-exe-download-btn"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>Download UnderstandBible.exe</span>
              </a>
              <Link
                href="/read"
                locale={locale}
                className={styles.themeBtn}
                style={{ textDecoration: 'none' }}
              >
                Open Web Reader →
              </Link>
            </div>

            <div
              style={{
                marginTop: '14px',
                fontSize: '12px',
                color: 'var(--color-text-secondary)',
                lineHeight: 1.5,
              }}
            >
              Windows 10 / 11 (64-bit) · Uses built-in Edge WebView2 · No
              redirect — downloads directly from this site.
            </div>
          </section>
        </div>
      </PageContent>
    </>
  );
}
