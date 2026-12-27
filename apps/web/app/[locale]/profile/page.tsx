'use client';

import {
  useEffect,
  useState,
  useRef,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { useParams } from 'next/navigation';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import {
  isCloudSupabaseConfigured,
  isSafeDesktopLoopbackUrl,
  loadAuthSession,
  OTP_LENGTH,
  requestSignupOtp,
  resendSignupOtp,
  saveAuthSession,
  signInWithCredentials,
  verifySignupOtp,
  type PendingSignupOtp,
  type UserProfileSession,
} from '../../../lib/auth/authClient';
import {
  detectRuntimePlatform,
  startDesktopBrowserLoginViaTauri,
  type RuntimePlatform,
} from '../../../lib/platform/tauriBridge';
import {
  loadCompletedChapters,
  loadReadingHistory,
  exportLocalStudyBackup,
  importLocalStudyBackup,
} from '../../../lib/progress/bibleProgress';
import {
  buildStudyExportSnapshot,
  exportStudyWorkbookXlsx,
  openStudyReportPdf,
} from '../../../lib/progress/studyExport';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import styles from '../../../components/pages/pages.module.css';

const DESKTOP_WEB_LOGIN_ORIGIN =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://understandbible.vercel.app';

export default function ProfilePage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';

  const [session, setSession] = useState<UserProfileSession | null>(null);
  const [platform, setPlatform] = useState<RuntimePlatform>('web');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [pendingOtp, setPendingOtp] = useState<PendingSignupOtp | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [devPreviewOtp, setDevPreviewOtp] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [desktopCallbackUrl, setDesktopCallbackUrl] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const id = window.setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(id);
  }, [resendCooldown]);

  const [stats, setStats] = useState({
    chaptersDone: 0,
    historyEntries: 0,
    bookmarksCount: 0,
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setPlatform(detectRuntimePlatform());
    setSession(loadAuthSession());

    try {
      const cb = new URLSearchParams(window.location.search).get(
        'desktop_callback',
      );
      if (isSafeDesktopLoopbackUrl(cb)) {
        setDesktopCallbackUrl(cb);
      }
    } catch {
      // Ignore query errors
    }

    try {
      const completed = loadCompletedChapters();
      const history = loadReadingHistory();
      const bmRaw = localStorage.getItem('understand_bible_bookmarks');
      const bmList = bmRaw ? JSON.parse(bmRaw) : [];
      setStats({
        chaptersDone: Object.keys(completed).length,
        historyEntries: history.length,
        bookmarksCount: Array.isArray(bmList) ? bmList.length : 0,
      });
    } catch {
      // Ignore storage errors
    }
  }, []);

  const redirectToDesktopCallback = (activeSession: UserProfileSession) => {
    if (!desktopCallbackUrl || !isSafeDesktopLoopbackUrl(desktopCallbackUrl)) {
      return;
    }
    const cb = new URL(desktopCallbackUrl);
    cb.searchParams.set('email', activeSession.email);
    cb.searchParams.set('name', activeSession.name);
    cb.searchParams.set(
      'token',
      activeSession.accessToken || `ub_${Date.now()}`,
    );
    window.location.href = cb.toString();
  };

  const handleSubmitAuth = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMessage(null);

    if (authMode === 'signup') {
      if (!pendingOtp) {
        const res = await requestSignupOtp({
          name: nameInput,
          email: emailInput,
          password: passwordInput,
        });
        setBusy(false);
        setStatusMessage(res.message);
        if (res.ok && res.pending) {
          setPendingOtp(res.pending);
          setOtpInput('');
          setDevPreviewOtp(res.devPreviewCode ?? null);
          setResendCooldown(60);
        }
        return;
      }

      const verifyRes = await verifySignupOtp({
        pending: pendingOtp,
        code: otpInput,
      });
      setBusy(false);
      setStatusMessage(verifyRes.message);
      if (verifyRes.ok && verifyRes.session) {
        setSession(verifyRes.session);
        setPendingOtp(null);
        setOtpInput('');
        setDevPreviewOtp(null);
        setPasswordInput('');
        if (desktopCallbackUrl) {
          redirectToDesktopCallback(verifyRes.session);
        }
      } else if (verifyRes.pending) {
        setPendingOtp(verifyRes.pending);
      }
      return;
    }

    const result = await signInWithCredentials({
      email: emailInput,
      password: passwordInput,
      name: nameInput,
      mode: 'signin',
    });
    setBusy(false);
    setStatusMessage(result.message);
    if (result.ok && result.session) {
      setSession(result.session);
      setPasswordInput('');
      if (desktopCallbackUrl) {
        redirectToDesktopCallback(result.session);
      }
    }
  };

  const handleResendOtp = async () => {
    if (!pendingOtp || resendCooldown > 0) return;
    setBusy(true);
    const res = await resendSignupOtp(pendingOtp);
    setBusy(false);
    setPendingOtp(res.pending);
    setDevPreviewOtp(res.devPreviewCode ?? null);
    setStatusMessage(res.message);
    if (res.ok) {
      setResendCooldown(60);
    }
  };

  const handleDesktopBrowserSignIn = async () => {
    setBusy(true);
    setStatusMessage(
      'Opening your system browser for secure Understand Bible login...',
    );
    const targetOrigin =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? window.location.origin
        : DESKTOP_WEB_LOGIN_ORIGIN;

    const res = await startDesktopBrowserLoginViaTauri(targetOrigin, locale);
    setBusy(false);
    setStatusMessage(res.message);
    if (res.launched && res.session) {
      const nextSess: UserProfileSession = {
        id: `desktop-${Date.now()}`,
        name: res.session.name,
        email: res.session.email,
        provider: 'browser-handoff',
        syncMode: isCloudSupabaseConfigured()
          ? 'cloud-supabase'
          : 'local-session',
        accessToken: res.session.token,
        signedInAt: new Date().toISOString(),
      };
      saveAuthSession(nextSess);
      setSession(nextSess);
    }
  };

  const handleSignOut = () => {
    saveAuthSession(null);
    setSession(null);
    setStatusMessage('Signed out cleanly.');
  };

  const handleExportData = () => {
    try {
      const json = exportLocalStudyBackup();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `understand-bible-account-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusMessage('Downloaded full backup file (.json).');
    } catch {
      setStatusMessage('Unable to export study data.');
    }
  };

  const handleExportExcel = async () => {
    try {
      const snapshot = buildStudyExportSnapshot(
        session ? { name: session.name, email: session.email } : undefined,
      );
      const fileName = await exportStudyWorkbookXlsx(snapshot);
      setStatusMessage(`Downloaded Excel workbook: ${fileName}`);
    } catch {
      setStatusMessage('Unable to generate Excel (.xlsx) export.');
    }
  };

  const handleExportPdf = () => {
    try {
      const snapshot = buildStudyExportSnapshot(
        session ? { name: session.name, email: session.email } : undefined,
      );
      const opened = openStudyReportPdf(snapshot);
      setStatusMessage(
        opened
          ? 'Opened print-ready Study Report — choose "Save as PDF" in your print dialog.'
          : 'Unable to open PDF print view.',
      );
    } catch {
      setStatusMessage('Unable to generate PDF study report.');
    }
  };

  const handleImportData = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = importLocalStudyBackup(text);
      setStatusMessage(
        `Restored ${res.importedChapters} completed chapters and ${res.importedHistory} history entries.`,
      );
    } catch {
      setStatusMessage('Invalid study export file.');
    } finally {
      e.target.value = '';
    }
  };

  const cloudReady = isCloudSupabaseConfigured();

  return (
    <>
      <PageHeader
        title="Profile & Account"
        subtitle="Your reading identity, synced study progress, and cross-platform sign-in."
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
          {/* Desktop Loopback Handoff Banner when browser opened by Tauri */}
          {desktopCallbackUrl && (
            <div
              className={styles.featurePanel}
              data-testid="desktop-handoff-banner"
              style={{ borderColor: 'var(--color-accent)' }}
            >
              <h3 className={styles.featurePanelTitle}>
                Understand Bible Desktop Login Request
              </h3>
              <p className={styles.featurePanelDesc}>
                {session
                  ? `You are signed in as ${session.email}. Click below to return your session safely to the Desktop App.`
                  : 'Sign in below on the website to automatically connect your Windows / Desktop application.'}
              </p>
              {session && (
                <button
                  type="button"
                  className={`${styles.themeBtn} ${styles.themeBtnActive}`}
                  onClick={() => redirectToDesktopCallback(session)}
                >
                  Complete Sign-In in Desktop App →
                </button>
              )}
            </div>
          )}

          {/* Account Card / Sign-In Card */}
          <section
            className={styles.featurePanel}
            data-testid="profile-account-panel"
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: '12px',
              }}
            >
              <h2 className={styles.featurePanelTitle} style={{ margin: 0 }}>
                {session
                  ? `Welcome, ${session.name}`
                  : 'Sign In / Create Account'}
              </h2>
              <span className={styles.featureBadge}>
                {platform === 'tauri-desktop'
                  ? 'Desktop App · Browser OAuth'
                  : platform === 'tauri-mobile'
                    ? 'Mobile App · Cloud Connect'
                    : cloudReady
                      ? 'Web · Cloud Sync Active'
                      : 'Web · Local Session (Cloud Ready)'}
              </span>
            </div>

            {session ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                }}
              >
                <div className={styles.featureMeta}>
                  {session.email} · Signed in{' '}
                  {new Date(session.signedInAt).toLocaleDateString()} · Mode:{' '}
                  {session.syncMode === 'cloud-supabase'
                    ? 'Cloud Database'
                    : 'Device Profile'}
                  {session.emailVerified ? ' · ✓ Email Verified' : ''}
                </div>

                <div className={`${styles.grid} ${styles.grid3}`}>
                  <div className={styles.featureCard}>
                    <div className={styles.featureMeta}>CHAPTERS COMPLETED</div>
                    <strong style={{ fontSize: '22px' }}>
                      {stats.chaptersDone}
                    </strong>
                  </div>
                  <div className={styles.featureCard}>
                    <div className={styles.featureMeta}>SAVED BOOKMARKS</div>
                    <strong style={{ fontSize: '22px' }}>
                      {stats.bookmarksCount}
                    </strong>
                  </div>
                  <div className={styles.featureCard}>
                    <div className={styles.featureMeta}>READING ENTRIES</div>
                    <strong style={{ fontSize: '22px' }}>
                      {stats.historyEntries}
                    </strong>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <Link
                    href="/bookmarks"
                    locale={locale}
                    className={`${styles.themeBtn} ${styles.themeBtnActive}`}
                    style={{ textDecoration: 'none' }}
                  >
                    Open Bookmarks
                  </Link>
                  <Link
                    href="/settings"
                    locale={locale}
                    className={styles.themeBtn}
                    style={{ textDecoration: 'none' }}
                  >
                    App Settings
                  </Link>
                  <button
                    type="button"
                    className={styles.themeBtn}
                    onClick={handleSignOut}
                    data-testid="profile-signout-btn"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                }}
              >
                {platform === 'tauri-desktop' && (
                  <div
                    className={styles.featureCard}
                    style={{ borderColor: 'var(--color-accent)' }}
                  >
                    <strong style={{ display: 'block', marginBottom: '6px' }}>
                      Desktop Sign-In Opens Your Default Browser
                    </strong>
                    <p
                      className={styles.featureDesc}
                      style={{ marginBottom: '10px' }}
                    >
                      For security, desktop login opens the Understand Bible
                      website in your browser and automatically redirects back
                      into this app once finished.
                    </p>
                    <button
                      type="button"
                      disabled={busy}
                      className={`${styles.themeBtn} ${styles.themeBtnActive}`}
                      onClick={handleDesktopBrowserSignIn}
                      data-testid="desktop-browser-login-btn"
                    >
                      {busy
                        ? 'Waiting for Browser...'
                        : 'Sign In via Browser ↗'}
                    </button>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className={`${styles.tab} ${authMode === 'signin' ? styles.tabActive : ''}`}
                    onClick={() => {
                      setAuthMode('signin');
                      setPendingOtp(null);
                      setDevPreviewOtp(null);
                      setStatusMessage(null);
                    }}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    className={`${styles.tab} ${authMode === 'signup' ? styles.tabActive : ''}`}
                    onClick={() => {
                      setAuthMode('signup');
                      setStatusMessage(null);
                    }}
                  >
                    Create Account (OTP)
                  </button>
                </div>

                <form
                  onSubmit={handleSubmitAuth}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    maxWidth: '420px',
                  }}
                >
                  {authMode === 'signup' && pendingOtp ? (
                    <>
                      <div className={styles.statusNotice} role="status">
                        Verification code requested for{' '}
                        <strong>{pendingOtp.email}</strong>.
                        {devPreviewOtp && (
                          <div style={{ marginTop: '6px' }}>
                            Local Preview OTP:{' '}
                            <strong
                              data-testid="otp-preview-code"
                              style={{
                                letterSpacing: '0.2em',
                                fontSize: '15px',
                              }}
                            >
                              {devPreviewOtp}
                            </strong>
                          </div>
                        )}
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={OTP_LENGTH}
                        required
                        className={styles.searchInput}
                        style={{
                          paddingInlineStart: '14px',
                          letterSpacing: '0.25em',
                          fontWeight: 700,
                        }}
                        value={otpInput}
                        onChange={(e) =>
                          setOtpInput(
                            e.target.value
                              .replace(/\D/g, '')
                              .slice(0, OTP_LENGTH),
                          )
                        }
                        placeholder="Enter 6-digit OTP code"
                        aria-label="6-digit OTP verification code"
                        data-testid="profile-otp-input"
                      />
                      <div
                        style={{
                          display: 'flex',
                          gap: '8px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <button
                          type="submit"
                          disabled={busy || otpInput.length !== OTP_LENGTH}
                          className={`${styles.themeBtn} ${styles.themeBtnActive}`}
                          data-testid="profile-verify-otp-btn"
                        >
                          Verify &amp; Create Account
                        </button>
                        <button
                          type="button"
                          disabled={busy || resendCooldown > 0}
                          className={styles.themeBtn}
                          onClick={handleResendOtp}
                        >
                          {resendCooldown > 0
                            ? `Resend in ${resendCooldown}s`
                            : 'Resend Code'}
                        </button>
                        <button
                          type="button"
                          className={styles.themeBtn}
                          onClick={() => {
                            setPendingOtp(null);
                            setDevPreviewOtp(null);
                            setOtpInput('');
                            setStatusMessage(null);
                          }}
                        >
                          Change Email
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      {authMode === 'signup' && (
                        <input
                          type="text"
                          className={styles.searchInput}
                          style={{ paddingInlineStart: '14px' }}
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          placeholder="Full Name (e.g. Ravi)"
                          aria-label="Full Name"
                        />
                      )}
                      <input
                        type="email"
                        required
                        className={styles.searchInput}
                        style={{ paddingInlineStart: '14px' }}
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="Email address"
                        aria-label="Email address"
                        data-testid="profile-email-input"
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        className={styles.searchInput}
                        style={{ paddingInlineStart: '14px' }}
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="Password (6+ characters)"
                        aria-label="Password"
                        data-testid="profile-password-input"
                      />
                      <div
                        style={{
                          display: 'flex',
                          gap: '10px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <button
                          type="submit"
                          disabled={busy}
                          className={`${styles.themeBtn} ${styles.themeBtnActive}`}
                          data-testid="profile-submit-btn"
                        >
                          {authMode === 'signin'
                            ? 'Sign In'
                            : 'Send Verification Code (OTP)'}
                        </button>
                        <Link
                          href="/settings"
                          locale={locale}
                          className={styles.themeBtn}
                          style={{ textDecoration: 'none' }}
                        >
                          Go to Settings
                        </Link>
                      </div>
                    </>
                  )}
                </form>
              </div>
            )}

            {statusMessage && (
              <p
                role="status"
                className={styles.featureMeta}
                style={{ marginTop: '12px', fontWeight: 600 }}
              >
                {statusMessage}
              </p>
            )}
          </section>

          {/* Optional Study Data Export Utility */}
          <section className={styles.featurePanel}>
            <h3 className={styles.featurePanelTitle}>Study Data Utility</h3>
            <p className={styles.featurePanelDesc}>
              Export your bookmarks, plans, highlights, and reading history as a
              formatted PDF report, multi-sheet Excel workbook (.xlsx), or full
              JSON backup for restore.
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`${styles.themeBtn} ${styles.themeBtnActive}`}
                onClick={handleExportPdf}
                data-testid="export-pdf-btn"
              >
                Export PDF Report
              </button>
              <button
                type="button"
                className={`${styles.themeBtn} ${styles.themeBtnActive}`}
                onClick={handleExportExcel}
                data-testid="export-excel-btn"
              >
                Export Excel (.xlsx)
              </button>
              <button
                type="button"
                className={styles.themeBtn}
                onClick={handleExportData}
              >
                Backup File (.json)
              </button>
              <button
                type="button"
                className={styles.themeBtn}
                onClick={() => fileInputRef.current?.click()}
              >
                Import Backup (.json)
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportData}
                style={{ display: 'none' }}
              />
            </div>
          </section>
        </div>
      </PageContent>
    </>
  );
}
