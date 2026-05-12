"use client";
import React from 'react';
import { useLanguage } from '../app/context/LanguageContext';

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  const flags = {
    en: '🇬🇧',
    ar: '🇩🇿',
    fr: '🇫🇷'
  };

  const labels = {
    en: 'English',
    ar: 'العربية',
    fr: 'Français'
  };

  return (
    <div className="relative group z-50">
       <button className="flex items-center gap-2 p-2 rounded-full hover:bg-[var(--m3-surface-variant)] transition-all text-xs font-bold uppercase">
          <span className="text-lg">{flags[language]}</span>
          <span className="hidden sm:inline">{language}</span>
       </button>
       <div className={`absolute ${language === 'ar' ? 'left-0' : 'right-0'} top-full mt-2 hidden group-hover:flex flex-col bg-[var(--m3-surface-container)] rounded-2xl shadow-xl border border-[var(--m3-outline-variant)] overflow-hidden min-w-[120px]`}>
          <button onClick={() => setLanguage('en')} className={`flex items-center gap-3 px-4 py-3 text-sm font-bold hover:bg-[var(--m3-surface-variant)] ${language === 'en' ? 'text-[var(--m3-primary)] bg-[var(--m3-surface-variant)]' : ''}`}>
             <span className="text-lg">🇬🇧</span> English
          </button>
          <button onClick={() => setLanguage('ar')} className={`flex items-center gap-3 px-4 py-3 text-sm font-bold hover:bg-[var(--m3-surface-variant)] ${language === 'ar' ? 'text-[var(--m3-primary)] bg-[var(--m3-surface-variant)]' : ''}`}>
             <span className="text-lg">🇩🇿</span> العربية
          </button>
          <button onClick={() => setLanguage('fr')} className={`flex items-center gap-3 px-4 py-3 text-sm font-bold hover:bg-[var(--m3-surface-variant)] ${language === 'fr' ? 'text-[var(--m3-primary)] bg-[var(--m3-surface-variant)]' : ''}`}>
             <span className="text-lg">🇫🇷</span> Français
          </button>
       </div>
    </div>
  );
}
