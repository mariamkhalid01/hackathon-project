import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import {useSettings} from '@/store/settings';
import type {Locale} from '@/types/vocabulary';
import ar from './locales/ar/translation.json';
import en from './locales/en/translation.json';

export const LOCALE_INFO: Record<Locale, {name: string; dir: 'ltr' | 'rtl'}> = {
  en: {name: 'English', dir: 'ltr'},
  ar: {name: 'عربي مصري', dir: 'rtl'},
};

function applyToDocument(locale: Locale): void {
  document.documentElement.lang = locale;
  document.documentElement.dir = LOCALE_INFO[locale].dir;
}

const initial = useSettings.getState().locale;

void i18n.use(initReactI18next).init({
  resources: {en: {translation: en}, ar: {translation: ar}},
  lng: initial,
  fallbackLng: 'en',
  // React already escapes everything it renders.
  interpolation: {escapeValue: false},
});
applyToDocument(initial);

// The settings store is the single source of truth for the language.
useSettings.subscribe(({locale}, previous) => {
  if (locale === previous.locale) return;
  applyToDocument(locale);
  void i18n.changeLanguage(locale);
});

export default i18n;
