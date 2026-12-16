import React, { createContext, useContext } from 'react';
import { de } from './locales/de';
import { en } from './locales/en';
import { es } from './locales/es';
import { fr } from './locales/fr';
import { it } from './locales/it';
import type { LocaleCode, LocaleMeta, TranslationDictionary } from './types';

export type { LocaleCode, LocaleMeta, TranslationDictionary };

const LOCALE_STORAGE_KEY = 'singularity_protocol_locale_v2';

export const DEFAULT_LOCALE: LocaleCode = 'en';

export const LOCALES: Record<LocaleCode, TranslationDictionary> = {
  en,
  de,
  fr,
  it,
  es,
};

export const SUPPORTED_LOCALES: LocaleMeta[] = [
  en.meta,
  de.meta,
  fr.meta,
  it.meta,
  es.meta,
];

export function isLocaleCode(val: unknown): val is LocaleCode {
  return val === 'de' || val === 'en' || val === 'fr' || val === 'it' || val === 'es';
}

export function detectInitialLocale(): LocaleCode {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isLocaleCode(stored)) {
      return stored;
    }
  } catch {
    // Ignore storage errors
  }

  return DEFAULT_LOCALE;
}

export function syncDocumentLang(locale: LocaleCode): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
  }
}

export function persistLocale(locale: LocaleCode): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage errors
  }
  syncDocumentLang(locale);
}

export function getTranslations(locale: LocaleCode): TranslationDictionary {
  return LOCALES[locale] ?? en;
}

export function interpolate(
  template: string,
  params: Record<string, string | number>,
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) =>
    params[key] !== undefined ? String(params[key]) : `{{${key}}}`,
  );
}

interface I18nContextValue {
  locale: LocaleCode;
  t: TranslationDictionary;
  setLocale: (locale: LocaleCode) => void;
}

const I18nContext = createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  t: en,
  setLocale: () => {},
});

export const I18nProvider: React.FC<{
  locale: LocaleCode;
  setLocale: (locale: LocaleCode) => void;
  children: React.ReactNode;
}> = ({ locale, setLocale, children }) => {
  const value: I18nContextValue = {
    locale,
    t: getTranslations(locale),
    setLocale,
  };
  return React.createElement(I18nContext.Provider, { value }, children);
};

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
