import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import translationFR from './locales/fr.json';
import translationEN from './locales/en.json';

// The translations
const resources = {
  fr: {
    translation: translationFR
  },
  en: {
    translation: translationEN
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'fr', // Base language
    fallbackLng: 'fr', // Fallback language

    interpolation: {
      escapeValue: false // React already escapes values to prevent XSS
    }
  });

export default i18n;
