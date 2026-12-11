import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const webRoot = path.resolve(__dirname, '..');

function collectKeys(obj, prefix = '') {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeys(v, full));
    } else {
      keys.push(full);
    }
  }
  return keys;
}

test('Phase 4 Multilingual: all 20 locales have complete message catalogs, today & studyUi keys', () => {
  const configSource = fs.readFileSync(
    path.join(webRoot, 'i18n/config.ts'),
    'utf8',
  );
  const expectedLocales = [
    'en',
    'te',
    'hi',
    'ta',
    'kn',
    'ml',
    'mr',
    'bn',
    'ur',
    'ar',
    'es',
    'pt',
    'fr',
    'de',
    'ru',
    'zh',
    'ja',
    'ko',
    'id',
    'sw',
  ];

  const enCatalog = JSON.parse(
    fs.readFileSync(path.join(webRoot, 'messages/en.json'), 'utf8'),
  );
  const expectedKeys = collectKeys(enCatalog).sort();

  assert.ok(expectedKeys.includes('studyPages.peopleTitle'));
  assert.ok(expectedKeys.includes('studyUi.allPeople'));
  assert.ok(expectedKeys.includes('today.makeWallpaper'));
  assert.ok(expectedKeys.includes('today.bibleCompleted'));
  assert.ok(expectedKeys.includes('history.logHeading'));
  assert.ok(expectedKeys.includes('history.colPassage'));
  assert.ok(expectedKeys.includes('header.wordUpdatedTitle'));

  for (const code of expectedLocales) {
    assert.ok(
      configSource.includes(`'${code}'`),
      `i18n/config.ts must list locale ${code}`,
    );
    const catalogPath = path.join(webRoot, 'messages', `${code}.json`);
    assert.ok(fs.existsSync(catalogPath), `Missing messages/${code}.json`);
    const parsed = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
    const actualKeys = collectKeys(parsed).sort();
    assert.deepEqual(
      actualKeys,
      expectedKeys,
      `Locale ${code} keys diverged from en.json`,
    );
  }

  const teCatalog = JSON.parse(
    fs.readFileSync(path.join(webRoot, 'messages/te.json'), 'utf8'),
  );
  assert.match(teCatalog.studyUi.allPeople, /[\u0C00-\u0C7F]/);
  assert.match(teCatalog.today.makeWallpaper, /[\u0C00-\u0C7F]/);
  assert.match(teCatalog.history.logHeading, /[\u0C00-\u0C7F]/);
});

test('Phase 4 English Nav Bar & Strict Locale Scripture Edition Matching', () => {
  const desktopNav = fs.readFileSync(
    path.join(webRoot, 'components/layout/DesktopNav.tsx'),
    'utf8',
  );
  assert.match(desktopNav, /enMessages\.nav/);
  assert.ok(!desktopNav.includes('navNativeText'));

  const bottomNav = fs.readFileSync(
    path.join(webRoot, 'components/layout/BottomNav.tsx'),
    'utf8',
  );
  assert.match(bottomNav, /enMessages\.nav/);
  assert.ok(!bottomNav.includes('bottomNative'));

  const dailyWords = fs.readFileSync(
    path.join(webRoot, 'data/bible/dailyWords.ts'),
    'utf8',
  );
  assert.match(dailyWords, /getLocaleDefaultEditionId/);
  assert.match(dailyWords, /editionMatchesLocale/);

  const useReaderSource = fs.readFileSync(
    path.join(webRoot, 'lib/reader/useReader.ts'),
    'utf8',
  );
  assert.match(useReaderSource, /getLocaleDefaultEditionId/);

  const fixturesSource = fs.readFileSync(
    path.join(webRoot, 'data/bible/fixtures/index.ts'),
    'utf8',
  );
  assert.match(fixturesSource, /edition\.language}-\$\{shortId\}/);
});

test('Phase 4 Clean Discover Sidebar (3 items), Floating Dock & Study Text Hygiene', () => {
  const desktopNav = fs.readFileSync(
    path.join(webRoot, 'components/layout/DesktopNav.tsx'),
    'utf8',
  );
  const submenuMatch = desktopNav.match(
    /id="desktop-discover-submenu"[\s\S]*?<\/div>\s*\)\}/,
  );
  assert.ok(submenuMatch, 'Discover submenu must exist in DesktopNav');
  const submenuHrefMatches = submenuMatch[0].match(/href="\/[^"]+"/g) ?? [];
  assert.deepEqual(
    submenuHrefMatches,
    ['href="/explore"', 'href="/vamsavali"', 'href="/geography"'],
    'Discover submenu must contain only Explore, Vamsavali, and Geography',
  );
  assert.match(desktopNav, /router\.push\('\/explore'/);

  const bibleReader = fs.readFileSync(
    path.join(webRoot, 'components/reader/BibleReader.tsx'),
    'utf8',
  );
  assert.match(bibleReader, /className=\{styles\.floatingDock\}/);

  const cleanHelperPath = path.join(webRoot, 'lib/text/cleanStudyText.ts');
  assert.ok(fs.existsSync(cleanHelperPath), 'cleanStudyText helper must exist');
  const cleanHelper = fs.readFileSync(cleanHelperPath, 'utf8');
  assert.match(cleanHelper, /export function cleanStudyText/);
});

test('Phase 4 Real Interactive Biblical Map & Journey Explorer Integration', () => {
  const pkgJson = JSON.parse(
    fs.readFileSync(path.join(webRoot, 'package.json'), 'utf8'),
  );
  assert.ok(
    pkgJson.dependencies?.leaflet,
    'apps/web/package.json must include leaflet dependency',
  );

  const journeysPath = path.join(webRoot, 'data/study/biblicalJourneys.ts');
  assert.ok(fs.existsSync(journeysPath), 'biblicalJourneys.ts must exist');
  const journeysSrc = fs.readFileSync(journeysPath, 'utf8');
  for (const symbol of [
    'JourneyWaypoint',
    'BiblicalJourney',
    'JourneyLeg',
    'JourneyFigureKey',
    'BIBLICAL_JOURNEYS',
    'getJourneysForPerson',
    'getJourneyDirections',
    'getJourneyTotalDistanceKm',
    'calculateHaversineKm',
    'calculateBearingDegrees',
    'lookupPilotVerseSnippet',
  ]) {
    assert.ok(
      journeysSrc.includes(symbol),
      `biblicalJourneys.ts must define ${symbol}`,
    );
  }
  for (const journeyId of [
    "'abraham'",
    "'jacob'",
    "'joseph'",
    "'exodus'",
    "'joshua'",
    "'ruth'",
    "'david'",
    "'elijah'",
    "'jonah'",
    "'jesus'",
    "'peter'",
    "'paul-1'",
    "'paul-2'",
    "'paul-rome'",
  ]) {
    assert.ok(
      journeysSrc.includes(journeyId),
      `biblicalJourneys.ts must include journey ${journeyId}`,
    );
  }
  assert.match(journeysSrc, /figureKey:\s*'moses'/);
  assert.match(journeysSrc, /Mount Nebo/);
  assert.match(journeysSrc, /exodus-19-/);
  assert.match(journeysSrc, /expandedPilotChapters\.generated\.json/);
  assert.match(journeysSrc, /confidence:\s*'candidate'/);
  assert.match(journeysSrc, /uncertaintyNote:/);

  const peopleGeoJsonPath = path.join(
    webRoot,
    'data/study/peopleGeography.generated.json',
  );
  const peopleGeoTsPath = path.join(webRoot, 'data/study/peopleGeography.ts');
  assert.ok(
    fs.existsSync(peopleGeoJsonPath),
    'peopleGeography.generated.json must exist',
  );
  assert.ok(fs.existsSync(peopleGeoTsPath), 'peopleGeography.ts must exist');
  const peopleGeoJson = JSON.parse(fs.readFileSync(peopleGeoJsonPath, 'utf8'));
  assert.ok(
    peopleGeoJson.totalPeople >= 180,
    'peopleGeography dataset must cover all 180+ study people',
  );
  assert.ok(
    peopleGeoJson.peopleWithGeographicRecords >= 170,
    'peopleGeography dataset must link 170+ people to verified places & verses',
  );
  const peopleGeoSrc = fs.readFileSync(peopleGeoTsPath, 'utf8');
  assert.match(peopleGeoSrc, /export function getPlacesForPerson/);
  assert.match(peopleGeoSrc, /export function getPeopleGeographyStats/);

  const verseFormatPath = path.join(
    webRoot,
    'components/geography/verseFormat.ts',
  );
  assert.ok(fs.existsSync(verseFormatPath), 'verseFormat.ts must exist');
  const verseFormatSrc = fs.readFileSync(verseFormatPath, 'utf8');
  assert.match(verseFormatSrc, /export function formatPlainVerseRef/);

  const dynamicMapPath = path.join(
    webRoot,
    'components/geography/DynamicBibleMap.tsx',
  );
  assert.ok(fs.existsSync(dynamicMapPath), 'DynamicBibleMap.tsx must exist');
  const dynamicMapSrc = fs.readFileSync(dynamicMapPath, 'utf8');
  assert.match(dynamicMapSrc, /next\/dynamic/);
  assert.match(dynamicMapSrc, /ssr:\s*false/);
  assert.match(dynamicMapSrc, /RealInteractiveBibleMap/);
  assert.match(dynamicMapSrc, /from '\.\/verseFormat'/);

  const realMapPath = path.join(
    webRoot,
    'components/geography/RealInteractiveBibleMap.tsx',
  );
  const realMapCssPath = path.join(
    webRoot,
    'components/geography/RealInteractiveBibleMap.module.css',
  );
  assert.ok(
    fs.existsSync(realMapPath),
    'RealInteractiveBibleMap.tsx must exist',
  );
  assert.ok(
    fs.existsSync(realMapCssPath),
    'RealInteractiveBibleMap.module.css must exist',
  );
  const realMapSrc = fs.readFileSync(realMapPath, 'utf8');
  assert.match(realMapSrc, /from 'leaflet'/);
  assert.match(realMapSrc, /cawm\.lib\.uiowa\.edu/);
  assert.match(realMapSrc, /dh\.gu\.se\/tiles\/imperium/);
  assert.match(realMapSrc, /World_Shaded_Relief/);
  assert.match(realMapSrc, /World_Imagery/);
  assert.ok(
    !realMapSrc.includes('tile.openstreetmap.org'),
    'Modern OpenStreetMap tiles must be removed',
  );
  assert.ok(
    !realMapSrc.includes('World_Boundaries_and_Places'),
    'Modern country/border labels overlay must be removed',
  );
  assert.match(realMapSrc, /ResizeObserver/);
  assert.match(realMapSrc, /invalidateSize/);
  assert.match(realMapSrc, /renderJourneyArrows/);
  assert.match(realMapSrc, /<span class="ub-popup-verse-pill">/);
  assert.match(realMapSrc, /Pan left/);
  assert.match(realMapSrc, /Pan right/);
  assert.match(realMapSrc, /Zoom in/);
  assert.match(realMapSrc, /Zoom out/);

  const realMapCss = fs.readFileSync(realMapCssPath, 'utf8');
  assert.match(realMapCss, /data-theme='glass'/);

  const geoPagePath = path.join(webRoot, 'app/[locale]/geography/page.tsx');
  const geoCssPath = path.join(
    webRoot,
    'app/[locale]/geography/geography.module.css',
  );
  assert.ok(fs.existsSync(geoCssPath), 'geography.module.css must exist');
  const geoPageSrc = fs.readFileSync(geoPagePath, 'utf8');
  assert.match(geoPageSrc, /DynamicBibleMap/);
  assert.match(geoPageSrc, /formatPlainVerseRef/);
  assert.match(geoPageSrc, /BIBLICAL_JOURNEYS/);
  assert.match(geoPageSrc, /getJourneysForPerson/);
  assert.match(geoPageSrc, /getPlacesForPerson/);
  assert.match(geoPageSrc, /getJourneyDirections/);
  assert.match(geoPageSrc, /getJourneyTotalDistanceKm/);
  assert.match(geoPageSrc, /lookupPilotVerseSnippet/);
  assert.match(geoPageSrc, /World English Bible/);
  assert.match(geoPageSrc, /ub_geo_focus_v1/);
  assert.match(geoPageSrc, /personParam/);
  assert.match(geoPageSrc, /Show All Sites/);
  assert.match(geoPageSrc, /Where It Started/);
  assert.match(geoPageSrc, /Next Stop/);
  assert.match(geoPageSrc, /Prev Stop/);
  assert.match(geoPageSrc, /Reset Full Route/);
  assert.match(geoPageSrc, /Play Tour/);
  assert.ok(
    !geoPageSrc.includes('/read?book='),
    'geography/page.tsx Scripture references must be plain non-link Book Name + Chapter:Verse badges',
  );
  assert.ok(
    !geoPageSrc.includes('<svg'),
    'geography/page.tsx should use DynamicBibleMap instead of static SVG projection',
  );

  const geoCss = fs.readFileSync(geoCssPath, 'utf8');
  assert.match(geoCss, /data-theme='glass'/);
  assert.match(geoCss, /overflow-x:\s*clip/);

  const peoplePageSrc = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/people/page.tsx'),
    'utf8',
  );
  assert.match(peoplePageSrc, /ub_people_focused_person_v1/);
  assert.match(peoplePageSrc, /Show All People/);
  assert.match(peoplePageSrc, /\/geography\?person=/);
  assert.ok(
    !peoplePageSrc.includes('PERSON_GEOGRAPHY_QUERY'),
    'people/page.tsx must not restrict Geography links to 4 figures',
  );

  const vamsavaliPageSrc = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/vamsavali/page.tsx'),
    'utf8',
  );
  assert.match(vamsavaliPageSrc, /ub_vamsavali_selected_person_v1/);
  assert.match(vamsavaliPageSrc, /ub_vamsavali_only_selected_v1/);
  assert.ok(
    !vamsavaliPageSrc.includes('PERSON_GEOGRAPHY_QUERY'),
    'vamsavali/page.tsx must not restrict Geography links to 4 figures',
  );
});

test('Phase 4 Geography Fullscreen, Stop Verse Labels & Clean Reader Mode without Greeting', () => {
  const layoutSrc = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/layout.tsx'),
    'utf8',
  );
  assert.match(
    layoutSrc,
    /rel="preconnect" href="https:\/\/server\.arcgisonline\.com"/,
  );
  assert.match(
    layoutSrc,
    /rel="preconnect" href="https:\/\/cawm\.lib\.uiowa\.edu"/,
  );

  const realMapSrc = fs.readFileSync(
    path.join(webRoot, 'components/geography/RealInteractiveBibleMap.tsx'),
    'utf8',
  );
  assert.match(realMapSrc, /renderJourneyStopLabels/);
  assert.match(realMapSrc, /mapFrameFullscreen/);
  assert.match(realMapSrc, /if \(hasJourney\) return;/);
  assert.match(realMapSrc, /reliefUnderlay/);
  assert.match(realMapSrc, /map-fullscreen-travelers/);
  assert.match(realMapSrc, /map-place-search-input/);
  assert.match(realMapSrc, /phoneticPlaceKey/);
  assert.match(realMapSrc, /ub-search-blink-ring/);

  const geoPageSrc = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/geography/page.tsx'),
    'utf8',
  );
  assert.match(
    geoPageSrc,
    /if \(placesOverlayJourney\) \{\s*return \[\];\s*\}/,
  );

  const appShellSrc = fs.readFileSync(
    path.join(webRoot, 'components/layout/AppShell.tsx'),
    'utf8',
  );
  assert.match(appShellSrc, /isReaderRoute/);
  assert.match(
    appShellSrc,
    /\{!isReaderRoute && <TopBar locale=\{locale\} \/>\}/,
  );
  assert.match(appShellSrc, /data-reader-fullscreen/);

  const bibleReaderSrc = fs.readFileSync(
    path.join(webRoot, 'components/reader/BibleReader.tsx'),
    'utf8',
  );
  assert.match(bibleReaderSrc, /data-testid="reader-settings-btn"/);
  assert.match(bibleReaderSrc, /isReaderFullscreen/);

  const readerSettingsSrc = fs.readFileSync(
    path.join(webRoot, 'components/reader/ReaderSettingsModal.tsx'),
    'utf8',
  );
  assert.match(readerSettingsSrc, /data-testid="reader-vamsavali-btn"/);
  assert.match(readerSettingsSrc, /Word Study/);
  assert.match(readerSettingsSrc, /Audio Bible/);
});

test('Phase 4 Onboarding Search, Denomination Labels, No License Clutter & Parallel Cross-Highlighting', () => {
  const editionsSrc = fs.readFileSync(
    path.join(webRoot, 'data/bible/editions.ts'),
    'utf8',
  );
  assert.match(editionsSrc, /export function formatTraditionLabel/);

  const onboardingSrc = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/onboarding/page.tsx'),
    'utf8',
  );
  assert.match(onboardingSrc, /data-testid="onboarding-language-search"/);
  assert.match(onboardingSrc, /data-testid="onboarding-tradition-search"/);
  assert.match(onboardingSrc, /data-testid="onboarding-primary-search"/);
  assert.match(onboardingSrc, /data-testid="onboarding-comparison-search"/);
  assert.match(onboardingSrc, /formatTraditionLabel/);
  assert.ok(
    !onboardingSrc.includes('edition.booksCount'),
    'Onboarding edition cards should not display book-count / license clutter',
  );

  const pickerSrc = fs.readFileSync(
    path.join(webRoot, 'components/reader/EditionPicker.tsx'),
    'utf8',
  );
  assert.match(pickerSrc, /data-testid="edition-picker-search"/);
  assert.match(pickerSrc, /formatTraditionLabel/);

  const readerSrc = fs.readFileSync(
    path.join(webRoot, 'components/reader/BibleReader.tsx'),
    'utf8',
  );
  assert.match(readerSrc, /verseBlockLinked/);
  assert.match(readerSrc, /compare-primary-/);
  assert.match(readerSrc, /compare-parallel-/);
  assert.match(readerSrc, /parallel-compare-banner/);
  assert.match(readerSrc, /reader-strict-done-btn/);
  assert.match(readerSrc, /reader-strict-done-locked/);
  assert.match(readerSrc, /hasScrolledThroughChapter/);
  assert.match(readerSrc, /hasMetReadingDwell/);

  const settingsModalSrc = fs.readFileSync(
    path.join(webRoot, 'components/reader/ReaderSettingsModal.tsx'),
    'utf8',
  );
  assert.ok(
    !settingsModalSrc.includes('onToggleCompleted'),
    'ReaderSettingsModal must not allow bypassing strict completion checks',
  );

  const historyPageSrc = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/history/page.tsx'),
    'utf8',
  );
  assert.ok(
    !historyPageSrc.includes('toggleChapterCompleted'),
    'History page must not allow bluffing chapter completion manually',
  );
});

test('Phase 4 Plans Strict Book Filtering, 3-Step Creator, Highlight Contrast & Full Verified Bibles', () => {
  const plansSrc = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/plans/page.tsx'),
    'utf8',
  );
  assert.match(plansSrc, /buildSequentialSchedule/);
  assert.match(plansSrc, /data-testid="plans-custom-wizard"/);
  assert.match(plansSrc, /data-testid="plans-browse-search"/);
  assert.match(plansSrc, /data-testid="plans-my-search"/);
  assert.match(plansSrc, /data-testid="pacing-mode-chapters"/);
  assert.match(plansSrc, /data-testid="pacing-mode-duration"/);
  assert.ok(
    !plansSrc.includes("title: 'Personal locally saved reading plan.'"),
    'Hardcoded fallback sample plan creator must be removed',
  );

  const readerCss = fs.readFileSync(
    path.join(webRoot, 'components/reader/BibleReader.module.css'),
    'utf8',
  );
  assert.match(readerCss, /\.highlight_gold[\s\S]*#111311/);

  const useReaderSrc = fs.readFileSync(
    path.join(webRoot, 'lib/reader/useReader.ts'),
    'utf8',
  );
  assert.match(useReaderSrc, /fetchFullBookChapters/);

  for (const ed of ['eng-web', 'eng-bsb', 'eng-dra', 'hin-irv', 'tel-irv']) {
    const genPath = path.join(webRoot, 'public/bibles', ed, 'GEN.json');
    assert.ok(fs.existsSync(genPath), `${ed}/GEN.json must exist`);
    const genJson = JSON.parse(fs.readFileSync(genPath, 'utf8'));
    assert.ok(
      Array.isArray(genJson.chapters?.['8']) &&
        genJson.chapters['8'].length >= 20,
      `${ed} Genesis 8 must contain full verified verses`,
    );
  }
  assert.ok(
    !fs.existsSync(path.join(webRoot, 'public/bibles/eng-kjv')),
    'Unapproved KJV text must never be exported under G-LIC-1',
  );
});

test('Phase 4 Curated Desktop Scenery Wallpapers & Right-Column Integration', () => {
  const expectedScenes = [
    '01-eagle-peaks.jpg',
    '02-deer-forest.jpg',
    '03-doves-olive.jpg',
    '04-lion-savannah.jpg',
    '05-sparrows-dawn.jpg',
    '06-gazelle-cliffs.jpg',
    '07-swans-lake.jpg',
    '08-monarch-meadow.jpg',
    '09-dolphins-sea.jpg',
    '10-galilee-boat.jpg',
    '11-mountain-stream.jpg',
    '12-sage-hills.jpg',
    '13-wheat-harvest.jpg',
    '14-almond-blossoms.jpg',
    '15-harbor-skyline.jpg',
  ];
  const sceneryDir = path.join(webRoot, 'public/wallpapers/scenery');
  assert.ok(
    fs.existsSync(sceneryDir),
    'scenery wallpaper directory must exist',
  );
  const present = fs.readdirSync(sceneryDir).filter((f) => f.endsWith('.jpg'));
  assert.equal(
    present.length,
    15,
    'Must contain 15 deduplicated unique scenery images',
  );
  for (const fname of expectedScenes) {
    assert.ok(
      fs.existsSync(path.join(sceneryDir, fname)),
      `Missing scenery file: ${fname}`,
    );
  }

  const wallpaperPageSrc = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/wallpapers/page.tsx'),
    'utf8',
  );
  assert.match(wallpaperPageSrc, /SCENERY_SCENES/);
  assert.match(wallpaperPageSrc, /drawRightColumnSceneryOverlay/);
  assert.match(wallpaperPageSrc, /cleanQuoteText/);
  assert.match(wallpaperPageSrc, /setOsWallpaperViaTauri/);
});

test('Phase 4 Post-Testing UX: Compare Button, Startup Splash, 8 Themes, Bookmarks, Flowchart, Expanded Plans, Multi-Channel Videos & Profile', () => {
  const readerSrc = fs.readFileSync(
    path.join(webRoot, 'components/reader/BibleReader.tsx'),
    'utf8',
  );
  assert.match(readerSrc, /data-testid="reader-compare-btn"/);

  const splashPath = path.join(webRoot, 'components/layout/StartupSplash.tsx');
  assert.ok(fs.existsSync(splashPath), 'StartupSplash.tsx must exist');
  const shellSrc = fs.readFileSync(
    path.join(webRoot, 'components/layout/AppShell.tsx'),
    'utf8',
  );
  assert.match(shellSrc, /<StartupSplash \/>/);

  const themeTransitionSrc = fs.readFileSync(
    path.join(webRoot, 'lib/theme/themeTransition.ts'),
    'utf8',
  );
  for (const mode of ['royal', 'dawn', 'candlelight', 'velvet', 'glass']) {
    assert.ok(
      themeTransitionSrc.includes(`'${mode}'`),
      `Theme catalog must define ${mode}`,
    );
  }

  const desktopNav = fs.readFileSync(
    path.join(webRoot, 'components/layout/DesktopNav.tsx'),
    'utf8',
  );
  assert.match(desktopNav, /href="\/bookmarks"/);

  const enCatalog = JSON.parse(
    fs.readFileSync(path.join(webRoot, 'messages/en.json'), 'utf8'),
  );
  assert.equal(enCatalog.nav.vamsavali, 'Genealogy');

  const bookmarksPagePath = path.join(
    webRoot,
    'app/[locale]/bookmarks/page.tsx',
  );
  assert.ok(fs.existsSync(bookmarksPagePath), 'bookmarks/page.tsx must exist');

  const timelineSrc = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/timeline/page.tsx'),
    'utf8',
  );
  assert.match(timelineSrc, /timeline-flowchart/);
  assert.match(timelineSrc, /TIMELINE_FLOWCHART_ELEMENTS/);
  assert.match(timelineSrc, /data-testid="timeline-reference-jump"/);

  const plansSrc = fs.readFileSync(
    path.join(webRoot, 'app/[locale]/plans/page.tsx'),
    'utf8',
  );
  assert.match(plansSrc, /plans-select-all-visible/);
  assert.match(plansSrc, /plans-category-filters/);
  assert.match(plansSrc, /expandedBrowsePlanId/);

  const videosDataSrc = fs.readFileSync(
    path.join(webRoot, 'data/study/cultureHistoryQaVideos.ts'),
    'utf8',
  );
  assert.match(videosDataSrc, /Dallas Theological Seminary/);

  const topBarSrc = fs.readFileSync(
    path.join(webRoot, 'components/layout/TopBar.tsx'),
    'utf8',
  );
  assert.match(topBarSrc, /href="\/profile"/);
  const profilePagePath = path.join(webRoot, 'app/[locale]/profile/page.tsx');
  assert.ok(fs.existsSync(profilePagePath), 'profile/page.tsx must exist');
  const profileSrc = fs.readFileSync(profilePagePath, 'utf8');
  assert.match(profileSrc, /isSafeDesktopLoopbackUrl/);
  assert.match(profileSrc, /startDesktopBrowserLoginViaTauri/);
});
