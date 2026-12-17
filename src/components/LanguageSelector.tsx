import React, { useState, useRef, useEffect } from 'react';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { SupportedLocale } from '../locales/translations';

interface LanguageSelectorProps {
  compact?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ compact = false }) => {
  const { locale, setLocale, currentLanguage, languages, t } = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (code: SupportedLocale) => {
    setLocale(code);
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 rounded transition-all border ${
          compact
            ? 'px-2.5 py-1 text-xs bg-neutral-900/90 border-neutral-700 hover:border-blue-500 text-neutral-200'
            : 'px-3 py-1.5 text-xs font-medium bg-neutral-900 border-neutral-700 hover:border-blue-500 hover:bg-neutral-800 text-white shadow-sm'
        }`}
        title={t('header.select_language')}
      >
        <span className="text-sm leading-none">{currentLanguage.flag}</span>
        <Globe className="w-3.5 h-3.5 text-blue-400" />
        <span className="font-semibold text-neutral-200 tracking-wide">
          {currentLanguage.nativeName}
        </span>
        <ChevronDown className={`w-3 h-3 text-neutral-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-64 rounded-lg bg-[#141414] border border-neutral-700/80 shadow-2xl shadow-black/80 z-50 py-1.5 backdrop-blur-md animate-in fade-in zoom-in-95 duration-100">
          <div className="px-3 py-2 border-b border-neutral-800 flex items-center justify-between">
            <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <Globe className="w-3 h-3 text-blue-400" />
              {t('header.select_language')}
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
              6 REGIONAL
            </span>
          </div>

          <div className="py-1 max-h-72 overflow-y-auto">
            {languages.map((lang) => {
              const isSelected = lang.code === locale;
              return (
                <button
                  key={lang.code}
                  onClick={() => handleSelect(lang.code)}
                  className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-neutral-800/80 transition-colors ${
                    isSelected ? 'bg-blue-600/15 text-blue-300 font-bold border-l-2 border-blue-500' : 'text-neutral-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">{lang.flag}</span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-white">{lang.nativeName}</span>
                        {lang.name !== lang.nativeName && (
                          <span className="text-[10px] text-neutral-400">({lang.name})</span>
                        )}
                      </div>
                      <p className="text-[10px] text-neutral-500">{lang.region}</p>
                    </div>
                  </div>

                  {isSelected && <Check className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="px-3 py-1.5 border-t border-neutral-800/80 bg-neutral-950/60 text-[10px] text-neutral-400 flex items-center justify-between">
            <span>NER Multi-lingual Matrix</span>
            <span className="font-mono text-neutral-500">ISO 639-1</span>
          </div>
        </div>
      )}
    </div>
  );
};
