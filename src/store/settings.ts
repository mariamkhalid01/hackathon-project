import {create} from 'zustand';
import {persist} from 'zustand/middleware';
import {config} from '@/config/app';
import {LOCALES, type Locale} from '@/types/vocabulary';

interface SettingsState {
  locale: Locale;
  timedQuestions: boolean;
  /** Answers per day. */
  dailyGoal: number;
  setLocale: (locale: Locale) => void;
  setTimedQuestions: (timed: boolean) => void;
  setDailyGoal: (goal: number) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      locale: 'en',
      timedQuestions: true,
      dailyGoal: config.practice.defaultDailyGoal,
      setLocale: (locale) => set({locale}),
      setTimedQuestions: (timedQuestions) => set({timedQuestions}),
      setDailyGoal: (dailyGoal) => set({dailyGoal}),
    }),
    {
      name: config.storageKeys.settings,
      version: 1,
      partialize: ({locale, timedQuestions, dailyGoal}) => ({locale, timedQuestions, dailyGoal}),
      merge: (stored, current) => {
        const saved = (stored ?? {}) as Partial<Record<keyof SettingsState, unknown>>;
        return {
          ...current,
          locale: LOCALES.find((l) => l === saved.locale) ?? current.locale,
          timedQuestions: typeof saved.timedQuestions === 'boolean' ? saved.timedQuestions : current.timedQuestions,
          dailyGoal: config.practice.dailyGoals.find((goal) => goal === saved.dailyGoal) ?? current.dailyGoal,
        };
      },
    },
  ),
);
