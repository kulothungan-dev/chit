/**
 * AGS Thangamaligai — Hook: useTheme
 *
 * Resolves theme-aware colors and settings dynamically based on the current uiStore theme mode.
 */

import { useUIStore } from '../stores/uiStore';
import { Colors } from '../constants/colors';

export function useTheme() {
  const themeMode = useUIStore((state) => state.themeMode);
  const toggleThemeMode = useUIStore((state) => state.toggleThemeMode);
  const setThemeMode = useUIStore((state) => state.setThemeMode);

  const isDark = themeMode === 'dark';

  // Compute theme-aware colors dynamically
  const themeColors = {
    ...Colors,
    background: {
      ...Colors.background,
      app: isDark ? '#1A1A1A' : '#F5F5F5',
      elevated: isDark ? '#242424' : '#FFFFFF',
      tabBar: isDark ? '#1E1E1E' : '#FFFFFF',
      card: isDark ? '#242424' : '#FFFFFF',
      muted: isDark ? '#2D2D2D' : '#F5F5F5',
    },
    text: {
      ...Colors.text,
      primary: isDark ? '#FFFFFF' : '#1A1A1A',
      secondary: isDark ? '#BDBDBD' : '#666666',
      muted: isDark ? '#757575' : '#9E9E9E',
      inverse: isDark ? '#1A1A1A' : '#FFFFFF',
    },
    border: {
      ...Colors.border,
      default: isDark ? '#333333' : '#E0E0E0',
      muted: isDark ? '#2D2D2D' : '#EEEEEE',
      dark: isDark ? '#424242' : '#BDBDBD',
    },
    neutral: {
      ...Colors.neutral,
      white: isDark ? '#FFFFFF' : '#FFFFFF', // Keep white as #FFFFFF for hardcoded light parts, but can adapt if needed
    },
  };

  return {
    themeMode,
    isDark,
    toggleThemeMode,
    setThemeMode,
    colors: themeColors,
  };
}

export type ThemeColors = ReturnType<typeof useTheme>['colors'];
export default useTheme;
