import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { AppLanguage, ReferenceSystemCode, ThemeMode } from '@/types/domain';

interface UiState {
  themeMode: ThemeMode;
  language: AppLanguage;
  defaultReferenceSystem: ReferenceSystemCode;
  showPointLabels: boolean;
  offlineClinicalCacheEnabled: boolean;
  notificationsEnabled: boolean;
  simulatedOffline: boolean;
  toastMessage: { id: number; text: string; tone: 'info' | 'success' | 'warning' | 'danger' } | null;

  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  setLanguage: (lang: AppLanguage) => void;
  setDefaultReferenceSystem: (code: ReferenceSystemCode) => void;
  setShowPointLabels: (show: boolean) => void;
  setOfflineClinicalCacheEnabled: (enabled: boolean) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setSimulatedOffline: (offline: boolean) => void;
  showToast: (text: string, tone?: 'info' | 'success' | 'warning' | 'danger') => void;
  clearToast: () => void;
}

export const useUiStore = create<UiState>()(persist((set) => ({
  themeMode: 'light',
  language: 'pt-BR',
  defaultReferenceSystem: 'chinese_gbt13734',
  showPointLabels: true,
  offlineClinicalCacheEnabled: false,
  notificationsEnabled: true,
  simulatedOffline: false,
  toastMessage: null,

  setThemeMode: (themeMode) => set({ themeMode }),
  toggleTheme: () =>
    set((s) => ({ themeMode: s.themeMode === 'dark' ? 'light' : 'dark' })),
  setLanguage: (language) => set({ language }),
  setDefaultReferenceSystem: (defaultReferenceSystem) => set({ defaultReferenceSystem }),
  setShowPointLabels: (showPointLabels) => set({ showPointLabels }),
  setOfflineClinicalCacheEnabled: (offlineClinicalCacheEnabled) =>
    set({ offlineClinicalCacheEnabled }),
  setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
  setSimulatedOffline: (simulatedOffline) => set({ simulatedOffline }),
  showToast: (text, tone = 'info') =>
    set({ toastMessage: { id: Date.now(), text, tone } }),
  clearToast: () => set({ toastMessage: null }),
}), {
  name: 'auri-preferences',
  storage: createJSONStorage(() => AsyncStorage),
  // Só preferências de uso. O cache clínico pede nova confirmação a cada abertura.
  partialize: ({ themeMode, language, defaultReferenceSystem, showPointLabels, notificationsEnabled }) =>
    ({ themeMode, language, defaultReferenceSystem, showPointLabels, notificationsEnabled }),
}));

/** O tema salvo já foi lido. Sem esperar, a abertura pousaria na cor errada. */
export function usePreferencesReady() {
  const [ready, setReady] = useState(() => useUiStore.persist.hasHydrated());
  useEffect(() => useUiStore.persist.onFinishHydration(() => setReady(true)), []);
  return ready;
}
