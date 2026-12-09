import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, '..');
const workspaceRoot = path.resolve(webRoot, '..', '..');

test('Phase 3 Study & Discovery routes all exist across App Router', () => {
  const routes = [
    'app/[locale]/people/page.tsx',
    'app/[locale]/culture/page.tsx',
    'app/[locale]/timeline/page.tsx',
    'app/[locale]/concordance/page.tsx',
    'app/[locale]/commentaries/page.tsx',
    'app/[locale]/perspectives/page.tsx',
    'app/[locale]/qa/page.tsx',
    'app/[locale]/videos/page.tsx',
    'app/[locale]/library/page.tsx',
    'app/[locale]/wallpapers/page.tsx',
    'app/[locale]/widget/page.tsx',
  ];

  for (const r of routes) {
    assert.ok(fs.existsSync(path.join(webRoot, r)), `Route exists: ${r}`);
  }
});

test('Verified open datasets and pilot verbatim USFM chapters generated accurately', () => {
  const geo = JSON.parse(
    fs.readFileSync(
      path.join(webRoot, 'data', 'study', 'geography.generated.json'),
      'utf8',
    ),
  );
  const peopleTimeline = JSON.parse(
    fs.readFileSync(
      path.join(webRoot, 'data', 'study', 'peopleAndTimelines.generated.json'),
      'utf8',
    ),
  );
  const catalog = JSON.parse(
    fs.readFileSync(
      path.join(webRoot, 'data', 'study', 'licensedCatalog.generated.json'),
      'utf8',
    ),
  );
  const pilotChapters = JSON.parse(
    fs.readFileSync(
      path.join(
        webRoot,
        'data',
        'bible',
        'fixtures',
        'expandedPilotChapters.generated.json',
      ),
      'utf8',
    ),
  );

  assert.ok(
    geo.places.length >= 150,
    'At least 150 real OpenBible locations bundled',
  );
  assert.ok(
    geo.attribution.includes('OpenBible.info'),
    'OpenBible attribution preserved',
  );
  assert.ok(
    peopleTimeline.people.length >= 150,
    'At least 150 Theographic people bundled',
  );
  assert.ok(
    peopleTimeline.events.length >= 150,
    'At least 150 timeline events bundled',
  );
  assert.equal(
    catalog.summary.totalRecords,
    1590,
    'Full 1,590 CSV record total preserved',
  );
  assert.ok(
    pilotChapters.TOB_1?.['eng-dra']?.length > 0,
    'Catholic Tobit 1 preserved in DRA',
  );
  assert.ok(
    !pilotChapters.TOB_1?.['eng-web'],
    'Protestant WEB does not synthesize Tobit',
  );
});

test('Audio rights enforcement holds TTS on CC BY-SA Indian Revised Versions', () => {
  const audioPolicy = fs.readFileSync(
    path.join(webRoot, 'lib', 'audio', 'bibleAudioPolicy.ts'),
    'utf8',
  );
  assert.ok(
    audioPolicy.includes("id === 'tel-irv'") &&
      audioPolicy.includes('canSynthesizeSpeech: false'),
  );
  assert.ok(
    audioPolicy.includes("id === 'eng-web'") &&
      audioPolicy.includes('canSynthesizeSpeech: true'),
  );
});

test('Dual theme styles cover Normal and Liquid Glass on modals, drawers and audio bar', () => {
  const targets = [
    'components/reader/BibleAudioBar.module.css',
    'components/reader/StudySheet.module.css',
    'components/reader/ContextualStudyPanel.module.css',
    'components/reader/UnderstandDrawer.module.css',
    'components/reader/ReaderSettingsModal.module.css',
    'components/reader/BibleOpeningLoader.module.css',
  ];

  for (const rel of targets) {
    const css = fs.readFileSync(path.join(webRoot, rel), 'utf8');
    assert.ok(
      css.includes("data-theme='glass'"),
      `${rel} styles Liquid Glass theme`,
    );
  }
});

test('Tauri v2 Desktop scaffold exists when checked out locally', () => {
  const tauriConfPath = path.join(
    workspaceRoot,
    'apps',
    'desktop',
    'src-tauri',
    'tauri.conf.json',
  );
  if (!fs.existsSync(tauriConfPath)) {
    return;
  }
  const tauriConf = JSON.parse(fs.readFileSync(tauriConfPath, 'utf8'));
  const cargoToml = fs.readFileSync(
    path.join(workspaceRoot, 'apps', 'desktop', 'src-tauri', 'Cargo.toml'),
    'utf8',
  );
  const rustLib = fs.readFileSync(
    path.join(workspaceRoot, 'apps', 'desktop', 'src-tauri', 'src', 'lib.rs'),
    'utf8',
  );

  assert.equal(tauriConf.productName, 'Understand Bible');
  assert.ok(
    Array.isArray(tauriConf.app.windows) && tauriConf.app.windows.length >= 2,
  );
  assert.ok(cargoToml.includes('tauri = { version = "2"'));
  assert.ok(
    rustLib.includes('set_desktop_wallpaper') &&
      rustLib.includes('toggle_widget_window'),
    'Desktop wallpaper and widget Tauri commands defined',
  );
});
