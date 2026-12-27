export type AppThemeMode =
  | 'light'
  | 'glass'
  | 'royal'
  | 'dawn'
  | 'candlelight'
  | 'velvet'
  | 'dark'
  | 'sepia';
export type AppPaletteMode = 'sacred' | 'heritage';

export interface UiThemeDefinition {
  id: AppThemeMode;
  label: string;
  tagline: string;
  swatchBg: string;
  swatchSurface: string;
  swatchText: string;
  swatchAccent: string;
  swatchPrimary: string;
  category: 'daylight' | 'evening';
  contrastNote: string;
  isGlassSurface: boolean;
}

export interface UiPaletteDefinition {
  id: AppPaletteMode;
  label: string;
  tagline: string;
  swatches: [string, string, string, string];
}

export const UI_PALETTE_CATALOG: UiPaletteDefinition[] = [
  {
    id: 'sacred',
    label: 'Sacred & Elegant',
    tagline: 'Forest green, muted gold & warm ivory paper tones.',
    swatches: ['#f7f4ea', '#183d32', '#c5a15a', '#292b28'],
  },
  {
    id: 'heritage',
    label: 'Heritage',
    tagline: 'Byzantine navy, burnished bronze & soft parchment.',
    swatches: ['#faf7f0', '#1c2d42', '#b8860b', '#1f2421'],
  },
];

export const UI_THEME_CATALOG: UiThemeDefinition[] = [
  {
    id: 'light',
    label: 'Sacred Ivory',
    tagline: 'Warm parchment daylight',
    swatchBg: '#f7f4ea',
    swatchSurface: '#ffffff',
    swatchText: '#292b28',
    swatchAccent: '#c5a15a',
    swatchPrimary: '#183d32',
    category: 'daylight',
    contrastNote: 'AA+',
    isGlassSurface: false,
  },
  {
    id: 'dawn',
    label: 'Dawn Olive Linen',
    tagline: 'Morning linen & botanical sage',
    swatchBg: '#fbf8ef',
    swatchSurface: '#fdfbf4',
    swatchText: '#1c2822',
    swatchAccent: '#b88c38',
    swatchPrimary: '#2b5441',
    category: 'daylight',
    contrastNote: 'AA+',
    isGlassSurface: false,
  },
  {
    id: 'sepia',
    label: 'Ancient Sepia',
    tagline: 'Classic ink on aged scroll',
    swatchBg: '#f4e8d1',
    swatchSurface: '#faf0dd',
    swatchText: '#3d3027',
    swatchAccent: '#b8944d',
    swatchPrimary: '#183d32',
    category: 'daylight',
    contrastNote: 'AA+',
    isGlassSurface: false,
  },
  {
    id: 'glass',
    label: 'Liquid Glass',
    tagline: 'Frosted emerald glass mist',
    swatchBg: '#061510',
    swatchSurface: '#132820',
    swatchText: '#ffffff',
    swatchAccent: '#e5c178',
    swatchPrimary: '#2d8664',
    category: 'evening',
    contrastNote: 'AA',
    isGlassSurface: true,
  },
  {
    id: 'royal',
    label: 'Royal Sanctuary',
    tagline: 'Midnight sapphire & champagne gold',
    swatchBg: '#070d1c',
    swatchSurface: '#131f3b',
    swatchText: '#f7f9ff',
    swatchAccent: '#f2cf7e',
    swatchPrimary: '#3b6fd8',
    category: 'evening',
    contrastNote: 'AA',
    isGlassSurface: true,
  },
  {
    id: 'candlelight',
    label: 'Amber Candlelight',
    tagline: 'Warm low-blue-light evening glass',
    swatchBg: '#110c07',
    swatchSurface: '#281b10',
    swatchText: '#fbf1df',
    swatchAccent: '#f3c16d',
    swatchPrimary: '#c9862b',
    category: 'evening',
    contrastNote: 'AA',
    isGlassSurface: true,
  },
  {
    id: 'velvet',
    label: 'Cathedral Velvet',
    tagline: 'Deep burgundy slate & rose gold',
    swatchBg: '#150b13',
    swatchSurface: '#2a1625',
    swatchText: '#fcf3f6',
    swatchAccent: '#eab875',
    swatchPrimary: '#a34d6d',
    category: 'evening',
    contrastNote: 'AA',
    isGlassSurface: true,
  },
  {
    id: 'dark',
    label: 'Night Obsidian',
    tagline: 'Minimal charcoal contrast',
    swatchBg: '#1a1d1a',
    swatchSurface: '#262b26',
    swatchText: '#f2efe6',
    swatchAccent: '#d4b06a',
    swatchPrimary: '#2d6b55',
    category: 'evening',
    contrastNote: 'AA+',
    isGlassSurface: false,
  },
];

export const THEME_TRANSITION_MS = 1400;
const CLEANUP_BUFFER_MS = 1550;

let activeTransitionTimer: number | undefined;

function beginSlowThemeTransition(direction?: 'to-glass' | 'to-normal') {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    root.removeAttribute('data-theme-switching');
    root.removeAttribute('data-theme-direction');
    return;
  }

  root.setAttribute('data-theme-switching', 'true');
  if (direction) {
    root.setAttribute('data-theme-direction', direction);
  }

  // Flush computed styles before changing theme attributes so transitions capture the exact start state
  void root.offsetHeight;

  if (activeTransitionTimer !== undefined) {
    window.clearTimeout(activeTransitionTimer);
  }
  activeTransitionTimer = window.setTimeout(() => {
    root.removeAttribute('data-theme-switching');
    root.removeAttribute('data-theme-direction');
    activeTransitionTimer = undefined;
  }, CLEANUP_BUFFER_MS);
}

/** Applies a theme mode with a slow, symmetric cross-dissolve between themes. */
export function applyThemeWithTransition(nextTheme: AppThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const currentTheme = root.getAttribute('data-theme');
  if (currentTheme === nextTheme) return;

  const isGlassLayer =
    UI_THEME_CATALOG.find((t) => t.id === nextTheme)?.isGlassSurface ?? false;
  const direction = isGlassLayer ? 'to-glass' : 'to-normal';
  beginSlowThemeTransition(direction);
  root.setAttribute('data-theme', nextTheme);

  try {
    localStorage.setItem('understand_bible_ui_theme', nextTheme);
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new Event('ub-theme-change'));
}

/** Applies a color palette with the same smooth slow cross-dissolve. */
export function applyPaletteWithTransition(nextPalette: AppPaletteMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const currentPalette = root.getAttribute('data-palette');
  if (currentPalette === nextPalette) return;

  beginSlowThemeTransition();
  root.setAttribute('data-palette', nextPalette);

  try {
    localStorage.setItem('understand_bible_ui_palette', nextPalette);
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new Event('ub-theme-change'));
}
