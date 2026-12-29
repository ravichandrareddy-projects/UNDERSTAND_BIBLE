'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import styles from '../../../components/pages/pages.module.css';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function DownloadPage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installMessage, setInstallMessage] = useState<string | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) {
      setInstallMessage(
        'In Chrome or Edge on Windows, click the Install icon in the address bar (or Menu → Apps → Install Understand Bible) to run it as a standalone desktop window right now.',
      );
      return;
    }
    await deferredPrompt.prompt();
    const res = await deferredPrompt.userChoice;
    setInstallMessage(
      res.outcome === 'accepted'
        ? 'Understand Bible is installed as a desktop app!'
        : 'Install cancelled — you can install anytime from the browser menu.',
    );
    setDeferredPrompt(null);
  };

  return (
    <>
      <PageHeader
        title="Download Understand Bible"
        subtitle="Fast Windows desktop experience and cross-platform install options."
        backHref="/settings"
        backLabel="Back to Settings"
      />
      <PageContent>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            maxWidth: '52rem',
          }}
        >
          {/* 1. Available Immediately: Standalone Desktop App (PWA) */}
          <section className={styles.featurePanel}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: '8px',
              }}
            >
              <h2 className={styles.featurePanelTitle} style={{ margin: 0 }}>
                💻 Windows Desktop App (Instant Install)
              </h2>
              <span className={styles.featureBadge}>✓ Ready Now</span>
            </div>
            <p className={styles.featurePanelDesc}>
              Install Understand Bible right from Chrome or Edge on Windows as a
              fast, standalone desktop app with its own taskbar icon, full
              window, offline Scripture caching, voice navigation, and Audio
              Bible.
            </p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`${styles.themeBtn} ${styles.themeBtnActive}`}
                onClick={handleInstallPwa}
                data-testid="install-desktop-pwa-btn"
              >
                Install Desktop App (Windows)
              </button>
              <Link
                href="/read"
                locale={locale}
                className={styles.themeBtn}
                style={{ textDecoration: 'none' }}
              >
                Open Web Reader →
              </Link>
            </div>
            {installMessage && (
              <div className={styles.statusNotice} role="status">
                {installMessage}
              </div>
            )}
          </section>

          {/* 2. Rust / Tauri Native Desktop Installer Status */}
          <section className={styles.featurePanel}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: '8px',
              }}
            >
              <h2 className={styles.featurePanelTitle} style={{ margin: 0 }}>
                ⚡ Native Windows Installer (Rust / Tauri v2)
              </h2>
              <span className={styles.featureBadge}>
                ✓ Built Locally (36 MB)
              </span>
            </div>
            <p className={styles.featurePanelDesc}>
              The standalone Rust &amp; Tauri v2 Windows application is compiled
              with native <strong>Windows Wallpaper Apply</strong> (
              <code>SystemParametersInfoW</code>), always-on-top{' '}
              <strong>Daily Verse Widget</strong>, and{' '}
              <strong>Browser Login Handoff</strong>. It embeds the full offline
              app using WebView2.
            </p>
            <div
              style={{
                display: 'flex',
                gap: '10px',
                flexWrap: 'wrap',
                marginBottom: '12px',
              }}
            >
              <a
                href="https://github.com/ravichandrareddy-projects/UNDERSTAND_BIBLE/releases"
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.themeBtn} ${styles.themeBtnActive}`}
                style={{ textDecoration: 'none' }}
              >
                Download from GitHub Releases ↗
              </a>
            </div>
            <div
              className={styles.disclaimerBanner}
              style={{ marginBottom: 0 }}
            >
              <strong>Local Build Ready:</strong>{' '}
              <code>
                apps/desktop/src-tauri/target/release/understand-bible-desktop.exe
              </code>{' '}
              (36.03 MB). Upload that binary to GitHub Releases so anyone can
              download it directly from the button above.
            </div>
          </section>
        </div>
      </PageContent>
    </>
  );
}
