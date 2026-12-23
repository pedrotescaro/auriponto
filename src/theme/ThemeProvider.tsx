import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { AuriColors, AuriShadows, darkColors, darkShadows, lightColors, lightShadows } from './tokens';
import { useUiStore } from '@/store/uiStore';

interface ThemeContextValue {
  colors: AuriColors;
  shadows: AuriShadows;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  colors: lightColors,
  shadows: lightShadows,
  isDark: false,
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const themeMode = useUiStore((s) => s.themeMode);

  const value = useMemo<ThemeContextValue>(() => {
    const isDark =
      themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');
    return {
      colors: isDark ? darkColors : lightColors,
      shadows: isDark ? darkShadows : lightShadows,
      isDark,
    };
  }, [themeMode, systemScheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
