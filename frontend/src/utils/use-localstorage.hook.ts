import 'dotenv';

import { LocalStorage } from '@interfaces/localstorage';
import { ColorSchemeMode } from '@sk-web-gui/react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
//Change ColorSchemeMode.Light to system preference when done (row 11)
export const useLocalStorage = create(
  persist<LocalStorage>(
    (set) => ({
      colorScheme: ColorSchemeMode.Light,
      setColorScheme: (colorScheme) => set(() => ({ colorScheme })),
    }),
    {
      name: `${process.env.NEXT_PUBLIC_APP_NAME}-admin-store`,
      storage: createJSONStorage(() => localStorage),
    }
  )
);
