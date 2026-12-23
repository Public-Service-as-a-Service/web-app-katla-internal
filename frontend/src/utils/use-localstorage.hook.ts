import 'dotenv';

import { LocalStorage } from '@interfaces/localstorage';
import { ColorSchemeMode } from '@sk-web-gui/react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export const useLocalStorage = create(
  persist<LocalStorage>(
    (set) => ({
      colorScheme: ColorSchemeMode.System,
      setColorScheme: (colorScheme) => set(() => ({ colorScheme })),
    }),
    {
      name: `${process.env.NEXT_PUBLIC_APP_NAME}-admin-store`,
      storage: createJSONStorage(() => localStorage),
      // Version 0 stored the light scheme the app was locked to, not a choice the user made, so a
      // stored scheme from then goes back to following the system.
      version: 1,
      migrate: (persistedState, version) => {
        const state = persistedState as LocalStorage;
        return version < 1 ? { ...state, colorScheme: ColorSchemeMode.System } : state;
      },
    }
  )
);
