import React, { useState, useEffect, useRef } from 'react';
import Header from './components/layout/Header';
import StrategicMap from './components/map/StrategicMap';
import Feed from './components/dashboard/Feed';
import AnalysisPanel from './components/analysis/AnalysisPanel';
import { REFRESH_INTERVAL } from './constants';
import { IntelligenceItem } from './types';
import { fetchLiveIntel } from './services/geminiService';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { Loader2 } from 'lucide-react';

const AppContent: React.FC = () => {
  const [intelItems, setIntelItems] = useState<IntelligenceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState<IntelligenceItem[]>([]);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  
  const { language } = useLanguage();
  
  // Use a ref to track the current language inside the interval closure
  const languageRef = useRef(language);
  
  // Update ref when language changes
  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  // Function to filter out items older than 2 days
  const filterOldItems = (items: IntelligenceItem[]): IntelligenceItem[] => {
    const now = Date.now();
    const TWO_DAYS_MS = 48 * 60 * 60 * 1000;
    return items.filter(item => {
        const itemTime = new Date(item.timestamp).getTime();
        return (now - itemTime) < TWO_DAYS_MS;
    });
  };

  // Function to fetch data. 
  // isBackground: if true, doesn't show full screen loader (for 10min updates)
  const loadData = async (isBackground: boolean = false) => {
    if (!isBackground) setLoading(true);
    
    try {
        const newItems = await fetchLiveIntel(languageRef.current);
        
        setIntelItems(prevItems => {
            // If it's a background update, merge new items with old ones
            if (isBackground) {
                // Simple deduplication by title to avoid repeating the exact same news
                const existingTitles = new Set(prevItems.map(i => i.title));
                const uniqueNewItems = newItems.filter(i => !existingTitles.has(i.title));
                
                const combined = [...uniqueNewItems, ...prevItems];
                // Enforce 48h rule on the entire list
                return filterOldItems(combined);
            } 
            // If it's a language switch or first load, replace everything (to ensure translation)
            else {
                return filterOldItems(newItems);
            }
        });
    } catch (e) {
        console.error("Failed to fetch intel", e);
    } finally {
        if (!isBackground) setLoading(false);
    }
  };

  // 1. Effect: Fetch on Mount AND when Language Changes
  useEffect(() => {
    // When language changes, we must reload the feed to get the translated content
    loadData(false);
  }, [language]);

  // 2. Effect: Periodic Updates (Every 10 minutes)
  useEffect(() => {
    const interval = setInterval(() => {
      console.log("Auto-refreshing intelligence feed...");
      loadData(true); // Background update
    }, REFRESH_INTERVAL);

    return () => clearInterval(interval);
  }, []);

  const handleSelectItem = (item: IntelligenceItem) => {
    // Single-select mode as requested:
    // Always replace the selection with the newly clicked item.
    setSelectedItems([item]);
    
    // Ensure the panel is open to show the analysis context
    if (!isAnalysisOpen) {
        setIsAnalysisOpen(true);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">
      <Header />
      
      <main className="flex-1 flex overflow-hidden relative">
        {/* Loading Overlay */}
        {loading && (
            <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center">
                <Loader2 className="animate-spin text-brand-500 mb-4" size={48} />
                <h2 className="text-xl font-bold text-slate-200 tracking-widest uppercase">Initializing Aegis Satellite Link</h2>
                <p className="text-slate-400 font-mono text-sm mt-2">Scanning Global Open Source Intelligence Feeds (Last 48h)...</p>
            </div>
        )}

        {/* Left: Intelligence Feed */}
        <div className="hidden md:block h-full border-e border-slate-800 z-20 shadow-xl">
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

        {/* Right: Analysis Panel (Collapsible) */}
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