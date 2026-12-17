import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { SupportedLocale, LanguageInfo, SUPPORTED_LANGUAGES, TRANSLATIONS } from '../locales/translations';

interface LocaleContextType {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  currentLanguage: LanguageInfo;
  languages: LanguageInfo[];
  t: (key: string, fallback?: string) => string;
  formatNumber: (num: number) => string;
  formatDate: (date: Date) => string;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

const STORAGE_KEY = 'drishti_user_locale';

interface LocaleProviderProps {
  children: ReactNode;
}

export const LocaleProvider: React.FC<LocaleProviderProps> = ({ children }) => {
  const [locale, setLocaleState] = useState<SupportedLocale>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && (saved === 'en' || saved === 'as' || saved === 'hi' || saved === 'bn' || saved === 'mni' || saved === 'brx')) {
        return saved as SupportedLocale;
      }
    } catch {
      // ignore storage errors
    }
    return 'en';
  });

  const setLocale = (newLocale: SupportedLocale) => {
    setLocaleState(newLocale);
    try {
      localStorage.setItem(STORAGE_KEY, newLocale);
      document.documentElement.lang = newLocale;
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    try {
      document.documentElement.lang = locale;
    } catch {
      // ignore
    }
  }, [locale]);

  const currentLanguage = useMemo(() => {
    return SUPPORTED_LANGUAGES.find((lang) => lang.code === locale) || SUPPORTED_LANGUAGES[0];
  }, [locale]);

  const t = (key: string, fallback?: string): string => {
    const activeDict = TRANSLATIONS[locale];
    if (activeDict && activeDict[key]) {
      return activeDict[key];
    }
    // Fallback to English dictionary
    const enDict = TRANSLATIONS.en;
    if (enDict && enDict[key]) {
      return enDict[key];
    }
    return fallback || key;
  };

  const formatNumber = (num: number): string => {
    try {
      const localeMap: Record<SupportedLocale, string> = {
        en: 'en-IN',
        as: 'as-IN',
        hi: 'hi-IN',
        bn: 'bn-IN',
        mni: 'mni-IN',
        brx: 'hi-IN' // Bodo often standardizes on devanagari numerals or IN standard
      };
      return new Intl.NumberFormat(localeMap[locale] || 'en-IN').format(num);
    } catch {
      return num.toLocaleString();
    }
  };

  const formatDate = (date: Date): string => {
    try {
      const localeMap: Record<SupportedLocale, string> = {
        en: 'en-IN',
        as: 'as-IN',
        hi: 'hi-IN',
        bn: 'bn-IN',
        mni: 'mni-IN',
        brx: 'hi-IN'
      };
      return date.toLocaleDateString(localeMap[locale] || 'en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return date.toDateString();
    }
  };

  const value: LocaleContextType = {
    locale,
    setLocale,
    currentLanguage,
    languages: SUPPORTED_LANGUAGES,
    t,
    formatNumber,
    formatDate
  };

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
};

export const useLocale = (): LocaleContextType => {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return context;
};
