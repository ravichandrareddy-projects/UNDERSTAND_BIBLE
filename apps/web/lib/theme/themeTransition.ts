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
  swatchAccent: string;
  isGlassSurface: boolean;
}

export const UI_THEME_CATALOG: UiThemeDefinition[] = [
  {
    id: 'light',
    label: 'Sacred Ivory',
    tagline: 'Warm parchment daylight',
    swatchBg: '#f7f4ea',
    swatchAccent: '#183d32',
    isGlassSurface: false,
  },
  {
    id: 'glass',
    label: 'Liquid Glass',
    tagline: 'Frosted emerald glass mist',
    swatchBg: '#061510',
    swatchAccent: '#e5c178',
    isGlassSurface: true,
  },
  {
    id: 'royal',
    label: 'Royal Sanctuary',
    tagline: 'Midnight sapphire & champagne gold',
    swatchBg: '#091124',
    swatchAccent: '#f2cf7e',
    isGlassSurface: true,
  },
  {
    id: 'dawn',
    label: 'Dawn Olive Linen',
    tagline: 'Morning linen & botanical sage',
    swatchBg: '#fbf8ef',
    swatchAccent: '#2b5441',
    isGlassSurface: false,
  },
  {
    id: 'candlelight',
    label: 'Amber Candlelight',
    tagline: 'Warm low-blue-light evening glass',
    swatchBg: '#120d08',
    swatchAccent: '#eba94f',
    isGlassSurface: true,
  },
  {
    id: 'velvet',
    label: 'Cathedral Velvet',
    tagline: 'Deep burgundy slate & rose gold',
    swatchBg: '#170c15',
    swatchAccent: '#ebb878',
    isGlassSurface: true,
  },
  {
    id: 'sepia',
    label: 'Ancient Sepia',
    tagline: 'Classic ink on aged scroll',
    swatchBg: '#f4e8d1',
    swatchAccent: '#c5a15a',
    isGlassSurface: false,
  },
  {
    id: 'dark',
    label: 'Night Obsidian',
    tagline: 'Minimal charcoal contrast',
    swatchBg: '#1a1d1a',
    swatchAccent: '#2d6b55',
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
