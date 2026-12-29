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
              <span className={styles.featureBadge}>In Progress</span>
            </div>
            <p className={styles.featurePanelDesc}>
              A lightweight native Windows <code>.exe</code> / <code>.msi</code>{' '}
              installer powered by Rust &amp; Tauri v2 is planned. The frontend
              desktop bridge (<code>tauriBridge.ts</code>) is ready, while the{' '}
              <code>src-tauri/</code> shell and signed Windows installer have
              not been compiled or published in this repository yet.
            </p>
            <div
              className={styles.disclaimerBanner}
              style={{ marginBottom: 0 }}
            >
              <strong>Honest Status:</strong> Use the instant Windows Desktop
              App install above to test today. Once the Rust / Tauri build is
              compiled and uploaded to GitHub Releases, the direct{' '}
              <code>.exe</code> / <code>.msi</code> download button will appear
              here.
            </div>
          </section>
        </div>
      </PageContent>
    </>
  );
}
