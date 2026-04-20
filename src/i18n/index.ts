import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';

import en from './locales/en.json';
import tr from './locales/tr.json';
import id from './locales/id.json';
import zh from './locales/zh.json';
import hi from './locales/hi.json';

export type LocaleCode = 'en' | 'tr' | 'id' | 'zh' | 'hi';
export const SUPPORTED_LOCALES: LocaleCode[] = ['en', 'tr', 'id', 'zh', 'hi'];
const STORAGE_KEY = 'mucitadasi.locale';

const resources = {
  en: { translation: en },
  tr: { translation: tr },
  id: { translation: id },
  zh: { translation: zh },
  hi: { translation: hi },
};

function detectLocale(): LocaleCode {
  const tag = Localization.getLocales()[0]?.languageCode ?? 'en';
  return (SUPPORTED_LOCALES as string[]).includes(tag) ? (tag as LocaleCode) : 'en';
}

export async function initI18n() {
  const stored = (await AsyncStorage.getItem(STORAGE_KEY)) as LocaleCode | null;
  const lng = stored ?? detectLocale();
  await i18n.use(initReactI18next).init({
    resources,
    lng,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    compatibilityJSON: 'v4',
  });
}

export async function setLocale(lng: LocaleCode) {
  await AsyncStorage.setItem(STORAGE_KEY, lng);
  await i18n.changeLanguage(lng);
}

export function currentLocale(): LocaleCode {
  const l = (i18n.language || 'en').slice(0, 2);
  return (SUPPORTED_LOCALES as string[]).includes(l) ? (l as LocaleCode) : 'en';
}

export default i18n;
