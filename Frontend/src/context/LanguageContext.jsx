import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { translations } from '../data/translations';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../services/storageService';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = loadFromStorage(STORAGE_KEYS.LANGUAGE, 'en');
    return saved === 'ta' ? 'ta' : 'en';
  });

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.LANGUAGE, lang);
    document.documentElement.lang = lang === 'ta' ? 'ta' : 'en';
  }, [lang]);

  const value = useMemo(() => {
    const t = translations[lang];
    return {
      lang,
      setLang,
      t,
      getDepartmentName: (deptId, fallbackName) =>
        t.departments?.[deptId]?.name || fallbackName || deptId,
      getDepartmentDesc: (deptId, fallbackDesc) =>
        t.departments?.[deptId]?.desc || fallbackDesc || '',
    };
  }, [lang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
