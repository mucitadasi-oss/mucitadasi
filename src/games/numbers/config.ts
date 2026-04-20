import { palette } from '@/theme/tokens';

/**
 * Repetition-with-variation: same mechanic, varied content pool.
 * Each "theme" is rendered as a big emoji so no raster assets are required.
 */
export type NumbersTheme = {
  id: string;
  emoji: string;
  color: string;
};

export const NUMBER_THEMES: NumbersTheme[] = [
  { id: 'balloons', emoji: '🎈', color: palette.coral },
  { id: 'apples', emoji: '🍎', color: palette.sunny },
  { id: 'ducks', emoji: '🦆', color: palette.mint },
  { id: 'stars', emoji: '⭐', color: palette.lavender },
  { id: 'fish', emoji: '🐟', color: palette.sky },
];

export function pickRandomTheme(exclude?: string): NumbersTheme {
  const pool = exclude ? NUMBER_THEMES.filter((t) => t.id !== exclude) : NUMBER_THEMES;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function pickTwoChoices(exclude?: string): [NumbersTheme, NumbersTheme] {
  const a = pickRandomTheme(exclude);
  const b = pickRandomTheme(a.id);
  return [a, b];
}

/**
 * Micro-loop target: ~5–10 seconds per round.
 * Kids 3–5 tolerate 1–10, so we cap target counts on the low side.
 */
export function pickTargetCount(): number {
  return Math.floor(Math.random() * 4) + 2; // 2..5
}
