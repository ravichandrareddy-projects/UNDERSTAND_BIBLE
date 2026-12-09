export type AppThemeMode = 'light' | 'glass' | 'dark' | 'sepia';
export type AppPaletteMode = 'sacred' | 'heritage';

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

/** Applies a theme mode with a slow, symmetric cross-dissolve between Normal and Liquid Glass. */
export function applyThemeWithTransition(nextTheme: AppThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const currentTheme = root.getAttribute('data-theme');
  if (currentTheme === nextTheme) return;

  const direction = nextTheme === 'glass' ? 'to-glass' : 'to-normal';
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
}
