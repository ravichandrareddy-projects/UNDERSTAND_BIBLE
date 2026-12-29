import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, '..');

test('All flagship themes define WCAG semantic contrast tokens', () => {
  const tokens = fs.readFileSync(
    path.join(webRoot, 'styles', 'tokens.css'),
    'utf8',
  );
  for (const theme of [
    'sacred',
    'dark',
    'sepia',
    'glass',
    'royal',
    'dawn',
    'candlelight',
    'velvet',
  ]) {
    assert.ok(
      tokens.includes(`'${theme}'`),
      `tokens.css includes theme/palette ${theme}`,
    );
  }
  for (const tok of [
    '--color-heading:',
    '--color-link:',
    '--color-card-bg:',
    '--color-badge-text:',
    '--color-conf-high-text:',
    '--color-conf-probable-text:',
    '--color-conf-candidate-text:',
  ]) {
    assert.ok(tokens.includes(tok), `tokens.css defines ${tok}`);
  }
});

test('Key CSS modules cover royal, candlelight, and velvet alongside glass', () => {
  const modules = [
    'app/[locale]/today/today.module.css',
    'app/[locale]/geography/geography.module.css',
    'components/pages/pages.module.css',
    'components/ui/Card.module.css',
    'components/ui/Tabs.module.css',
    'components/ui/Button.module.css',
    'components/reader/BibleAudioBar.module.css',
  ];
  for (const rel of modules) {
    const css = fs.readFileSync(path.join(webRoot, rel), 'utf8');
    assert.ok(
      css.includes("data-theme='royal'") &&
        css.includes("data-theme='candlelight'") &&
        css.includes("data-theme='velvet'"),
      `${rel} handles royal, candlelight, and velvet themes`,
    );
  }
});

test('Settings page renders visual palette & theme swatch pickers', () => {
  const settings = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/settings/page.tsx'),
    'utf8',
  );
  assert.ok(settings.includes('UI_PALETTE_CATALOG'));
  assert.ok(settings.includes('Daylight &amp; Paper'));
  assert.ok(settings.includes('Evening &amp; Glass'));
  assert.ok(settings.includes('Aa · John 1:5'));
});

test('Daily verse context and voice readout are wired on Today and Audio Bar', () => {
  const dailyWords = fs.readFileSync(
    path.join(webRoot, 'data/bible/dailyWords.ts'),
    'utf8',
  );
  assert.ok(dailyWords.includes('resolveDailyVerseContext'));
  assert.ok(dailyWords.includes('historicalSetting'));
  assert.ok(dailyWords.includes('passageContext'));
  assert.ok(dailyWords.includes('crossRefs'));

  const today = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/today/page.tsx'),
    'utf8',
  );
  assert.ok(today.includes('daily-verse-context-card'));
  assert.ok(today.includes('daily-verse-voice-btn'));
  assert.ok(today.includes('speakDailyVerse'));

  const audioBar = fs.readFileSync(
    path.join(webRoot, 'components/reader/BibleAudioBar.tsx'),
    'utf8',
  );
  assert.ok(audioBar.includes('buildVerseSpeechText'));
  assert.ok(audioBar.includes('Book, Chapter &amp; Verse'));

  const speakHelper = fs.readFileSync(
    path.join(webRoot, 'lib/audio/speakVerse.ts'),
    'utf8',
  );
  assert.ok(speakHelper.includes('getEditionAudioRights'));
  assert.ok(
    speakHelper.includes(
      'chapter ${params.chapterNumber}, verse ${params.verseNumber}',
    ),
  );
});

test('Trusted Resources dataset includes Fortis+, Mike Winger, and Expedition Bible', () => {
  const trusted = fs.readFileSync(
    path.join(webRoot, 'data/study/trustedResources.ts'),
    'utf8',
  );
  assert.ok(trusted.includes('https://fortisplus.org/'));
  assert.ok(trusted.includes('https://www.youtube.com/@MikeWinger'));
  assert.ok(trusted.includes('https://www.youtube.com/@ExpeditionBible'));
  assert.ok(trusted.includes('TRUSTED_RESOURCES_DISCLAIMER'));

  const videos = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/videos/page.tsx'),
    'utf8',
  );
  assert.ok(videos.includes('trusted-resources-section'));
});

test('Geography hides redundant Route Status tab when person has no curated route', () => {
  const geo = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/geography/page.tsx'),
    'utf8',
  );
  assert.ok(geo.includes('showJourneysTab'));
  assert.ok(!geo.includes('Route Status`'));
});

test('Profile supports OTP signup flow and PDF/Excel study exports', () => {
  const auth = fs.readFileSync(
    path.join(webRoot, 'lib/auth/authClient.ts'),
    'utf8',
  );
  assert.ok(auth.includes('requestSignupOtp'));
  assert.ok(auth.includes('verifySignupOtp'));
  assert.ok(auth.includes('resendSignupOtp'));

  const exporter = fs.readFileSync(
    path.join(webRoot, 'lib/progress/studyExport.ts'),
    'utf8',
  );
  assert.ok(exporter.includes('exportStudyWorkbookXlsx'));
  assert.ok(exporter.includes('openStudyReportPdf'));
  assert.ok(exporter.includes('write-excel-file/browser'));

  const profile = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/profile/page.tsx'),
    'utf8',
  );
  assert.ok(profile.includes('profile-otp-input'));
  assert.ok(profile.includes('export-pdf-btn'));
  assert.ok(profile.includes('export-excel-btn'));
});

test('Map zigzag route animation, Back to Discover button, and global Voice+Audio FAB exist', () => {
  const routeAnim = fs.readFileSync(
    path.join(webRoot, 'components/geography/routeAnimation.ts'),
    'utf8',
  );
  assert.ok(routeAnim.includes('buildZigzagLegPoints'));
  assert.ok(routeAnim.includes('buildFullZigzagRoute'));
  assert.ok(routeAnim.includes('sampleRouteAtProgress'));
  assert.ok(!routeAnim.toLowerCase().includes('checkpoint'));

  const realMap = fs.readFileSync(
    path.join(webRoot, 'components/geography/RealInteractiveBibleMap.tsx'),
    'utf8',
  );
  assert.ok(realMap.includes('TRAVEL_DURATION_MS = 12000'));
  assert.ok(realMap.includes('buildFullZigzagRoute'));
  assert.ok(realMap.includes('map-travel-bar'));
  assert.ok(realMap.includes('keepBuffer: 1'));

  const pageHeader = fs.readFileSync(
    path.join(webRoot, 'components/layout/PageHeader.tsx'),
    'utf8',
  );
  assert.ok(pageHeader.includes('Back to Discover'));
  assert.ok(pageHeader.includes('page-back-btn'));

  const fab = fs.readFileSync(
    path.join(webRoot, 'components/reader/FloatingVoiceFab.tsx'),
    'utf8',
  );
  assert.ok(fab.includes('global-voice-mic-btn'));
  assert.ok(fab.includes('global-audio-bible-btn'));
  assert.ok(fab.includes('ub-toggle-audio-bible'));

  const shell = fs.readFileSync(
    path.join(webRoot, 'components/layout/AppShell.tsx'),
    'utf8',
  );
  assert.ok(shell.includes('FloatingVoiceFab'));

  const parser = fs.readFileSync(
    path.join(webRoot, 'lib/audio/voiceRefParser.ts'),
    'utf8',
  );
  assert.ok(parser.includes('parseVoiceScriptureCommand'));

  const library = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/library/page.tsx'),
    'utf8',
  );
  assert.ok(library.includes('COLLECTED &amp; LOADED NOW'));
  assert.ok(library.includes('TO COLLECT NEXT (CATALOGUED)'));
});

test('Voice parser handles merged digits (John 316, John 44, Psalm 231) and persistent mic prefs exist', () => {
  const parser = fs.readFileSync(
    path.join(webRoot, 'lib/audio/voiceRefParser.ts'),
    'utf8',
  );
  assert.ok(parser.includes('splitMergedChapterVerse'));
  assert.ok(parser.includes("'JHN:316'"));
  assert.ok(parser.includes("'JHN:44'"));
  assert.ok(parser.includes("'PSA:231'"));
  assert.ok(parser.includes("'ROM:828'"));
  assert.ok(parser.includes('convertSpokenNumbers'));

  const prefs = fs.readFileSync(
    path.join(webRoot, 'lib/audio/voicePrefs.ts'),
    'utf8',
  );
  assert.ok(prefs.includes('understand_bible_voice_prefs_v1'));
  assert.ok(prefs.includes('requestMicPermissionOnce'));
  assert.ok(prefs.includes('VOICE_NAVIGATE_EVENT'));

  const reader = fs.readFileSync(
    path.join(webRoot, 'components/reader/BibleReader.tsx'),
    'utf8',
  );
  assert.ok(reader.includes('VOICE_NAVIGATE_EVENT'));

  const useReaderSrc = fs.readFileSync(
    path.join(webRoot, 'lib/reader/useReader.ts'),
    'utf8',
  );
  assert.ok(useReaderSrc.includes('Math.ceil(targetVerseNumber / size)'));

  const settings = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/settings/page.tsx'),
    'utf8',
  );
  assert.ok(settings.includes('Always Listening (Hands-Free)'));
  assert.ok(settings.includes('requestMicPermissionOnce'));
});

test('Map defaults to fast Esri Relief CDN tiles and /download page exists', () => {
  const realMap = fs.readFileSync(
    path.join(webRoot, 'components/geography/RealInteractiveBibleMap.tsx'),
    'utf8',
  );
  assert.ok(realMap.includes("defaultTileLayer = 'relief'"));
  assert.ok(realMap.includes('fadeAnimation: false'));
  assert.ok(realMap.includes('stallTimer'));

  const dlPage = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/download/page.tsx'),
    'utf8',
  );
  assert.ok(dlPage.includes('direct-exe-download-btn'));
  assert.ok(dlPage.includes('href="/downloads/UnderstandBible.exe"'));
  assert.ok(dlPage.includes('download="UnderstandBible.exe"'));
  assert.ok(!dlPage.includes('github.com'));
});

test('Daily Live Wallpaper engine, auto-sync component, and dedicated Settings tab exist', () => {
  const engine = fs.readFileSync(
    path.join(webRoot, 'lib/wallpaper/dailyWallpaperEngine.ts'),
    'utf8',
  );
  assert.ok(engine.includes('DAILY_WALLPAPER_PREFS_KEY'));
  assert.ok(engine.includes('renderDailyWallpaperPng'));
  assert.ok(engine.includes('applyDailyWallpaperNow'));
  assert.ok(engine.includes('setOsWallpaperViaTauri'));
  assert.ok(engine.includes('getLocalYmd'));

  const sync = fs.readFileSync(
    path.join(webRoot, 'components/wallpaper/DailyWallpaperSync.tsx'),
    'utf8',
  );
  assert.ok(sync.includes('isTauriNative()'));
  assert.ok(sync.includes('applyDailyWallpaperNow'));

  const shell = fs.readFileSync(
    path.join(webRoot, 'components/layout/AppShell.tsx'),
    'utf8',
  );
  assert.ok(shell.includes('DailyWallpaperSync'));

  const settings = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/settings/page.tsx'),
    'utf8',
  );
  assert.ok(settings.includes("id: 'wallpaper'"));
  assert.ok(settings.includes('daily-wallpaper-toggle'));
  assert.ok(settings.includes('daily-wallpaper-apply-now'));
  assert.ok(settings.includes('daily-wallpaper-status'));
});
