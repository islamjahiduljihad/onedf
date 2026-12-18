import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppThemeMode } from '../types/pdf.types';
import { STORAGE_KEYS } from '../constants/storageKeys';

interface SettingsState {
  themeMode: AppThemeMode;
  horizontalScroll: boolean;
  enablePaging: boolean;
  keepScreenAwake: boolean;

  setThemeMode: (mode: AppThemeMode) => void;
  toggleHorizontalScroll: () => void;
  togglePaging: () => void;
  toggleKeepScreenAwake: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    set => ({
      themeMode: 'system',
      horizontalScroll: false,
      enablePaging: false,
      keepScreenAwake: true,

      setThemeMode: themeMode => set({ themeMode }),
      toggleHorizontalScroll: () =>
        set(state => ({ horizontalScroll: !state.horizontalScroll })),
      togglePaging: () => set(state => ({ enablePaging: !state.enablePaging })),
      toggleKeepScreenAwake: () =>
        set(state => ({ keepScreenAwake: !state.keepScreenAwake })),
    }),
    {
      name: STORAGE_KEYS.SETTINGS_STORE,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
