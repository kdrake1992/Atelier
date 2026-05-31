import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { I18nManager } from 'react-native';

import { LOCALES, isRTL } from './locales';
import { resources } from './translations';

const STORAGE_KEY = 'atelier.language';

// Pick the best supported locale for the device (exact tag, else base language).
function deviceLanguage(): string {
  const tags = getLocales().map((l) => l.languageTag ?? '').filter(Boolean);
  for (const tag of tags) {
    if (LOCALES.some((l) => l.code === tag)) return tag;
    const base = tag.split('-')[0];
    const match = LOCALES.find((l) => l.code === base || l.code.startsWith(base + '-'));
    if (match) return match.code;
  }
  return 'en';
}

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    lng: deviceLanguage(),
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    returnNull: false,
  });
}

// Load the user's saved choice (overrides device default) once on app start.
export async function loadSavedLanguage(): Promise<void> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    if (saved && saved !== i18n.language) await setLanguage(saved, false);
  } catch {
    // ignore — fall back to device/English
  }
}

export async function setLanguage(code: string, persist = true): Promise<void> {
  await i18n.changeLanguage(code);
  if (persist) {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, code);
    } catch {
      // ignore
    }
  }
  const rtl = isRTL(code);
  if (I18nManager.isRTL !== rtl) {
    I18nManager.allowRTL(rtl);
    I18nManager.forceRTL(rtl); // full RTL flip takes effect after an app reload on native
  }
}

export default i18n;
