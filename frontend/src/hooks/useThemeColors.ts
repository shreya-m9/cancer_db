import { useEffect, useState } from 'react';

const TOKENS = {
  series: ['--series-1', '--series-2', '--series-3', '--series-4', '--series-5', '--series-6', '--series-7', '--series-8'],
  surface: '--surface',
  labelDark: '--chart-label-dark',
  grid: '--chart-grid',
  axis: '--chart-axis',
  textPrimary: '--text-primary',
  textSecondary: '--text-secondary',
} as const;

function read() {
  const css = getComputedStyle(document.documentElement);
  const get = (name: string) => css.getPropertyValue(name).trim();
  return {
    series: TOKENS.series.map(get),
    surface: get(TOKENS.surface),
    labelDark: get(TOKENS.labelDark),
    grid: get(TOKENS.grid),
    axis: get(TOKENS.axis),
    textPrimary: get(TOKENS.textPrimary),
    textSecondary: get(TOKENS.textSecondary),
  };
}

export type ThemeColors = ReturnType<typeof read>;

/**
 * The color tokens from styles/tokens.css, as plain values for chart libraries
 * that need real colors rather than CSS variables. Updates when the OS
 * switches between light and dark mode.
 */
export function useThemeColors(): ThemeColors {
  const [colors, setColors] = useState(read);
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setColors(read());
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return colors;
}
