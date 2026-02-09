import React from 'react';
import { IntelligenceItem } from '../../types';
import { ConfidenceBadge, TypeBadge } from '../ui/Badge';
import { Clock, MapPin } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface FeedProps {
  items: IntelligenceItem[];
  onSelect: (item: IntelligenceItem) => void;
  selectedIds: string[];
}

const Feed: React.FC<FeedProps> = ({ items, onSelect, selectedIds }) => {
  const { t } = useLanguage();

  return (
    <div className="h-full flex flex-col bg-slate-950 border-e border-slate-800 w-full md:w-96 z-10">
      <div className="p-4 border-b border-slate-800 bg-slate-950 sticky top-0">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">{t.incomingIntel}</h2>
        <div className="flex gap-2 mt-2">
            <span className="text-xs text-brand-500 font-mono">{items.length} {t.activeReports}</span>
        </div>
      </div>
      
      <div className="overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-slate-800">
        {items.map((item) => {
          const isSelected = selectedIds.includes(item.id);
          return (
            <div 
              key={item.id}
              onClick={() => onSelect(item)}
              className={`p-4 border-b border-slate-800/50 cursor-pointer transition-colors hover:bg-slate-900 ${isSelected ? 'bg-slate-900 border-s-2 border-brand-500' : 'border-s-2 border-transparent'}`}
            >
              <div className="flex justify-between items-start mb-2">
                <TypeBadge type={item.type} />
                <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                  <Clock size={10} />
                  {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
              
              <h3 className={`text-sm font-semibold mb-2 leading-tight ${isSelected ? 'text-brand-400' : 'text-slate-200'}`}>
                {item.title}
              </h3>
              
              <p className="text-xs text-slate-400 line-clamp-2 mb-3">
                {item.summary}
              </p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[10px] text-slate-500">
                   <MapPin size={10} />
                   {t.regions[item.region]}
                </div>
                <ConfidenceBadge level={item.confidence} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Feed;