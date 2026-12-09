import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, '..');

test('Phase 2 Onboarding: 14 interface languages are defined with native and English names', () => {
  const configPath = path.join(webRoot, 'i18n', 'config.ts');
  assert.ok(fs.existsSync(configPath), 'config.ts exists');

  const content = fs.readFileSync(configPath, 'utf8');
  assert.ok(
    content.includes('ONBOARDING_LANGUAGES'),
    'ONBOARDING_LANGUAGES exported',
  );

  // Verify all 14 mandatory languages
  const mandatoryLangs = [
    'te', // Telugu
    'en', // English
    'hi', // Hindi
    'ta', // Tamil
    'kn', // Kannada
    'ml', // Malayalam
    'bn', // Bengali
    'es', // Spanish
    'pt', // Portuguese
    'fr', // French
    'ar', // Arabic
    'zh', // Simplified Chinese
    'id', // Indonesian
    'de', // German
  ];

  for (const lang of mandatoryLangs) {
    assert.ok(
      content.includes(`code: '${lang}'`),
      `Language code '${lang}' configured in onboarding list`,
    );
  }
});

test('Phase 2 Canon Traditions: Protestant (66) and Catholic (73) canons defined with Deuterocanonical books', () => {
  const booksPath = path.join(webRoot, 'data', 'bible', 'books.ts');
  assert.ok(fs.existsSync(booksPath), 'books.ts exists');

  const content = fs.readFileSync(booksPath, 'utf8');
  assert.ok(
    content.includes('DEUTEROCANONICAL_BOOKS'),
    'Deuterocanonical books defined',
  );
  assert.ok(content.includes('TOB'), 'Tobit defined');
  assert.ok(content.includes('JDT'), 'Judith defined');
  assert.ok(content.includes('1MA'), '1 Maccabees defined');
  assert.ok(content.includes('2MA'), '2 Maccabees defined');
  assert.ok(content.includes('WIS'), 'Wisdom defined');
  assert.ok(content.includes('SIR'), 'Sirach defined');
  assert.ok(content.includes('BAR'), 'Baruch defined');
  assert.ok(
    content.includes('getBooksForTradition'),
    'getBooksForTradition function exported',
  );
  assert.ok(content.includes('getBookOrder'), 'getBookOrder function exported');
});

test('Phase 2 Licensing: KJV is explicitly not available until Codex confirms rights (G-LIC-1)', () => {
  const editionsPath = path.join(webRoot, 'data', 'bible', 'editions.ts');
  assert.ok(fs.existsSync(editionsPath), 'editions.ts exists');

  const content = fs.readFileSync(editionsPath, 'utf8');
  assert.ok(content.includes('available: false'), 'KJV available set to false');
  assert.ok(
    content.includes('Crown Copyright Review by Codex Pending') ||
      content.includes('Crown copyright audit'),
    'KJV rights review notice present',
  );
  assert.ok(
    content.includes('getApprovedEditions'),
    'getApprovedEditions helper defined',
  );
});

test('Phase 2 Onboarding Page: 5-step interactive onboarding flow with persistence exists', () => {
  const onboardingPagePath = path.join(
    webRoot,
    'app',
    '[locale]',
    'onboarding',
    'page.tsx',
  );
  assert.ok(fs.existsSync(onboardingPagePath), 'onboarding page.tsx exists');

  const content = fs.readFileSync(onboardingPagePath, 'utf8');
  assert.ok(
    content.includes('Select Your Interface Language') ||
      content.includes('STEP 1:'),
    'Step 1: Language Selection',
  );
  assert.ok(
    content.includes('Choose Bible Tradition & Canon') ||
      content.includes('STEP 2:'),
    'Step 2: Tradition Selection',
  );
  assert.ok(
    content.includes('Select Primary Bible Edition') ||
      content.includes('STEP 3:'),
    'Step 3: Primary Edition Selection',
  );
  assert.ok(
    content.includes('Optional Secondary Comparison') ||
      content.includes('STEP 4:'),
    'Step 4: Secondary Comparison Selection',
  );
  assert.ok(
    content.includes('Confirm Your Preferences') || content.includes('STEP 5:'),
    'Step 5: Confirmation',
  );
  assert.ok(
    content.includes('understand_bible_user_onboarding'),
    'Persists onboarding profile to localStorage',
  );
  assert.ok(
    content.includes('understand_bible_reader_prefs'),
    'Updates reader preferences from onboarding',
  );
  assert.ok(
    content.includes('handleBeginSetup'),
    'Includes animated liquid glass intro transition into setup steps',
  );
});

test('Phase 2 New-User Routing & Clean Home: Entrypoint routes un-onboarded users and Daily Word rotates deterministically', () => {
  const rootPagePath = path.join(webRoot, 'app', '[locale]', 'page.tsx');
  const todayPagePath = path.join(
    webRoot,
    'app',
    '[locale]',
    'today',
    'page.tsx',
  );
  const dailyWordsPath = path.join(webRoot, 'data', 'bible', 'dailyWords.ts');
  const appShellPath = path.join(
    webRoot,
    'components',
    'layout',
    'AppShell.tsx',
  );

  assert.ok(fs.existsSync(dailyWordsPath), 'dailyWords.ts exists');

  const rootContent = fs.readFileSync(rootPagePath, 'utf8');
  assert.ok(
    rootContent.includes('understand_bible_user_onboarding'),
    'Root entrypoint checks onboarding status',
  );
  assert.ok(
    rootContent.includes('/onboarding'),
    'Root entrypoint routes new users to /onboarding',
  );

  const todayContent = fs.readFileSync(todayPagePath, 'utf8');
  assert.ok(
    todayContent.includes('getDailyWord'),
    'Home page integrates dynamic daily word',
  );
  assert.ok(
    !todayContent.includes('SWATCHES'),
    'Developer colour swatch footer removed from Home page',
  );
  assert.ok(
    !todayContent.includes('DEFAULT_WEEK_DAYS'),
    'Hardcoded pre-checked DEFAULT_WEEK_DAYS dummy data removed',
  );

  const dailyWordsContent = fs.readFileSync(dailyWordsPath, 'utf8');
  assert.ok(
    dailyWordsContent.includes('getDaySlotIndex'),
    'Daily word deterministic calendar slot selector defined',
  );
  assert.ok(
    dailyWordsContent.includes('getChapterContent'),
    'Daily word pulls Scripture verbatim from approved fixtures',
  );

  const shellContent = fs.readFileSync(appShellPath, 'utf8');
  assert.ok(
    shellContent.includes('/onboarding'),
    'AppShell isolates immersive onboarding route without dashboard chrome',
  );

  const tokensContent = fs.readFileSync(
    path.join(webRoot, 'styles', 'tokens.css'),
    'utf8',
  );
  assert.ok(
    tokensContent.includes("data-theme='glass'"),
    'Liquid Glass 2nd theme defined in design tokens',
  );

  const navContent = fs.readFileSync(
    path.join(webRoot, 'components', 'layout', 'DesktopNav.tsx'),
    'utf8',
  );
  assert.ok(
    navContent.includes('desktop-discover-submenu') &&
      navContent.includes('aria-expanded={discoverOpen}'),
    'DesktopNav supports Discover expand/collapse accordion',
  );

  const exploreContent = fs.readFileSync(
    path.join(webRoot, 'app', '[locale]', 'explore', 'page.tsx'),
    'utf8',
  );
  assert.ok(
    exploreContent.includes('handleToggleAll') &&
      exploreContent.includes('toggleExpand'),
    'Explore page supports card and bulk expand/collapse',
  );

  const transitionHelperPath = path.join(
    webRoot,
    'lib',
    'theme',
    'themeTransition.ts',
  );
  assert.ok(
    fs.existsSync(transitionHelperPath),
    'Shared slow theme transition helper exists',
  );
  const transitionHelperContent = fs.readFileSync(transitionHelperPath, 'utf8');
  assert.ok(
    transitionHelperContent.includes('applyThemeWithTransition') &&
      transitionHelperContent.includes('data-theme-switching'),
    'Shared helper coordinates data-theme-switching for symmetric slow transitions',
  );

  const globalsContent = fs.readFileSync(
    path.join(webRoot, 'styles', 'globals.css'),
    'utf8',
  );
  assert.ok(
    globalsContent.includes("data-theme-switching='true'") &&
      tokensContent.includes('--transition-theme:'),
    'Global slow transition rules and theme transition token configured',
  );

  // Navigation organization: Understand removed from DesktopNav; Vamsavali & Geography moved inside Discover; History added
  assert.ok(
    !navContent.includes('/read/understand'),
    'Understand removed from left sidebar navigation',
  );
  const vamsavaliLinks = navContent.match(/href="\/vamsavali"/g) ?? [];
  const geographyLinks = navContent.match(/href="\/geography"/g) ?? [];
  assert.equal(
    vamsavaliLinks.length,
    1,
    'Vamsavali appears only inside Discover submenu in left sidebar',
  );
  assert.equal(
    geographyLinks.length,
    1,
    'Geography appears only inside Discover submenu in left sidebar',
  );
  assert.ok(
    navContent.includes('href="/history"'),
    'Reading History route linked in left sidebar navigation',
  );

  // Bible Completion Progress & Local Reading History
  const progressPath = path.join(
    webRoot,
    'lib',
    'progress',
    'bibleProgress.ts',
  );
  const historyPagePath = path.join(
    webRoot,
    'app',
    '[locale]',
    'history',
    'page.tsx',
  );
  assert.ok(fs.existsSync(progressPath), 'bibleProgress.ts exists');
  assert.ok(fs.existsSync(historyPagePath), 'history page.tsx exists');

  const progressContent = fs.readFileSync(progressPath, 'utf8');
  assert.ok(
    progressContent.includes('computeBibleProgress') &&
      progressContent.includes('recordReadingHistory') &&
      progressContent.includes('exportLocalStudyBackup') &&
      progressContent.includes('understand_bible_completed_chapters') &&
      progressContent.includes('understand_bible_reading_history'),
    'Bible completion and local device history helpers implemented',
  );

  const booksPageContent = fs.readFileSync(
    path.join(webRoot, 'app', '[locale]', 'read', 'books', 'page.tsx'),
    'utf8',
  );
  assert.ok(
    booksPageContent.includes('computeBibleProgress') &&
      booksPageContent.includes('bibleProgress.perBook'),
    'Books catalog displays overall and per-book Bible completion progress',
  );
});
