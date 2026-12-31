import {create} from 'zustand';
import {persist} from 'zustand/middleware';
import {config} from '@/config/app';
import {LOCALES, type Locale} from '@/types/vocabulary';

interface SettingsState {
  locale: Locale;
  timedQuestions: boolean;
  setLocale: (locale: Locale) => void;
  setTimedQuestions: (timed: boolean) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      locale: 'en',
      timedQuestions: true,
      setLocale: (locale) => set({locale}),
      setTimedQuestions: (timedQuestions) => set({timedQuestions}),
    }),
    {
      name: config.storageKeys.settings,
      version: 1,
      partialize: ({locale, timedQuestions}) => ({locale, timedQuestions}),
      merge: (stored, current) => {
        const saved = (stored ?? {}) as Partial<Record<keyof SettingsState, unknown>>;
        return {
          ...current,
          locale: LOCALES.find((l) => l === saved.locale) ?? current.locale,
          timedQuestions: typeof saved.timedQuestions === 'boolean' ? saved.timedQuestions : current.timedQuestions,
        };
      },
    },
  ),
);
