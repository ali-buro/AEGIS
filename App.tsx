import React, { useState, useEffect, useRef } from 'react';
import Header from './components/layout/Header';
import StrategicMap from './components/map/StrategicMap';
import Feed from './components/dashboard/Feed';
import AnalysisPanel from './components/analysis/AnalysisPanel';
import { REFRESH_INTERVAL } from './constants';
import { IntelligenceItem } from './types';
import { fetchLiveIntel } from './services/geminiService';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { Loader2, AlertTriangle, RefreshCw } from 'lucide-react';

const AppContent: React.FC = () => {
  const [intelItems, setIntelItems] = useState<IntelligenceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<IntelligenceItem[]>([]);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  
  const { language } = useLanguage();
  const languageRef = useRef(language);
  
  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  const filterOldItems = (items: IntelligenceItem[]): IntelligenceItem[] => {
    const now = Date.now();
    const TWO_DAYS_MS = 48 * 60 * 60 * 1000;
    return items.filter(item => {
        const itemTime = new Date(item.timestamp).getTime();
        return (now - itemTime) < TWO_DAYS_MS;
    });
  };

  const loadData = async (isBackground: boolean = false) => {
    if (!isBackground) setLoading(true);
    setError(null);
    
    try {
        const newItems = await fetchLiveIntel(languageRef.current);
        
        if (!isBackground && (!newItems || newItems.length === 0)) {
           // If we are in foreground and got 0 items, check if it might be an API key issue
           // We don't throw, but we set a state to show a warning if list remains empty
        }

        setIntelItems(prevItems => {
            if (isBackground) {
                const existingTitles = new Set(prevItems.map(i => i.title));
                const uniqueNewItems = newItems.filter(i => !existingTitles.has(i.title));
                const combined = [...uniqueNewItems, ...prevItems];
                return filterOldItems(combined);
            } else {
                return filterOldItems(newItems);
            }
        });
    } catch (e) {
        console.error("Failed to fetch intel", e);
        if (!isBackground) setError("Failed to establish satellite link.");
    } finally {
        if (!isBackground) setLoading(false);
    }
  };

  useEffect(() => {
    loadData(false);
  }, [language]);

  useEffect(() => {
    const interval = setInterval(() => {
      console.log("Auto-refreshing intelligence feed...");
      loadData(true);
    }, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, []);

  const handleSelectItem = (item: IntelligenceItem) => {
    setSelectedItems([item]);
    if (!isAnalysisOpen) {
        setIsAnalysisOpen(true);
    }
  };

  // Check if we have no items after loading finished
  const isEmptyState = !loading && intelItems.length === 0;

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">
      <Header />
      
      <main className="flex-1 flex overflow-hidden relative">
        {/* Loading Overlay */}
        {loading && (
            <div className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center">
                <Loader2 className="animate-spin text-brand-500 mb-4" size={48} />
                <h2 className="text-xl font-bold text-slate-200 tracking-widest uppercase">Initializing Aegis Satellite Link</h2>
                <p className="text-slate-400 font-mono text-sm mt-2">Scanning Global Open Source Intelligence Feeds (Last 48h)...</p>
            </div>
        )}

        {/* Empty State / Error Overlay */}
        {isEmptyState && (
           <div className="absolute inset-0 z-40 bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
              <div className="bg-slate-900/50 p-8 rounded-2xl border border-slate-800 max-w-md backdrop-blur">
                <AlertTriangle className="text-amber-500 mx-auto mb-4" size={48} />
                <h2 className="text-xl font-bold text-slate-100 mb-2">NO ACTIVE INTELLIGENCE</h2>
                <p className="text-slate-400 mb-6">
                  Unable to retrieve live reports. This usually indicates the <strong>API_KEY</strong> is missing or invalid in the environment variables.
                </p>
                <button 
                  onClick={() => loadData(false)}
                  className="bg-brand-600 hover:bg-brand-500 text-white px-6 py-2 rounded font-medium flex items-center gap-2 mx-auto transition-colors"
                >
                  <RefreshCw size={16} /> Retry Connection
                </button>
              </div>
           </div>
        )}

        {/* Left: Intelligence Feed */}
        <div className="hidden md:block h-full border-e border-slate-800 z-20 shadow-xl bg-slate-950">
           <Feed 
             items={intelItems} 
             onSelect={handleSelectItem} 
             selectedIds={selectedItems.map(i => i.id)}
           />
        </div>

        {/* Center: Map */}
        <div className="flex-1 relative bg-slate-900 z-0">
          <StrategicMap items={intelItems} onSelectItem={handleSelectItem} />
        </div>

        {/* Right: Analysis Panel */}
        {isAnalysisOpen && (
          <AnalysisPanel 
            selectedItems={selectedItems} 
            onClose={() => {
                setIsAnalysisOpen(false);
                setSelectedItems([]);
            }} 
          />
        )}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
};

export default App;