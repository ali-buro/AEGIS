import React from 'react';
import { Globe, Bell, ChevronDown } from 'lucide-react';
import { useLanguage, Language } from '../../contexts/LanguageContext';

const Header: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();

  return (
    <header className="h-14 border-b border-slate-800 bg-slate-950 flex items-center justify-between px-4 sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <div className="bg-brand-600/20 p-1.5 rounded text-brand-500">
          <Globe size={20} />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-wider text-slate-100 uppercase">
            {t.appTitle} <span className="text-slate-500 font-normal">| {t.subTitle}</span>
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-4 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            {t.systemNominal}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse"></span>
            {t.streamConnected}
          </div>
        </div>
        
        <div className="flex items-center gap-3 border-s border-slate-800 ps-6">
          
          {/* Language Selector */}
          <div className="relative group">
            <button className="flex items-center gap-1 text-xs font-bold text-slate-300 hover:text-white transition-colors uppercase">
              {language}
              <ChevronDown size={12} />
            </button>
            <div className="absolute right-0 mt-2 w-24 bg-slate-900 border border-slate-700 rounded shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
              <button onClick={() => setLanguage('en')} className={`block w-full text-left px-4 py-2 text-xs hover:bg-slate-800 ${language === 'en' ? 'text-brand-400' : 'text-slate-300'}`}>ENGLISH</button>
              <button onClick={() => setLanguage('fr')} className={`block w-full text-left px-4 py-2 text-xs hover:bg-slate-800 ${language === 'fr' ? 'text-brand-400' : 'text-slate-300'}`}>FRANÇAIS</button>
              <button onClick={() => setLanguage('ar')} className={`block w-full text-left px-4 py-2 text-xs hover:bg-slate-800 ${language === 'ar' ? 'text-brand-400' : 'text-slate-300'}`}>العربية</button>
            </div>
          </div>

          <button className="text-slate-400 hover:text-slate-100 transition-colors relative">
            <Bell size={18} />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full"></span>
          </button>
          <div className="w-8 h-8 rounded bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-300">
            OP
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;