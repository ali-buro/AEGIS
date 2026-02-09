import React, { useState } from 'react';
import { IntelligenceItem, GeneratedAnalysis } from '../../types';
import { generateAssessment } from '../../services/geminiService';
import { Bot, Loader2, FileText, AlertTriangle, TrendingUp, Activity } from 'lucide-react';
import { ConfidenceBadge } from '../ui/Badge';
import { useLanguage } from '../../contexts/LanguageContext';

interface AnalysisPanelProps {
  selectedItems: IntelligenceItem[];
  onClose: () => void;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ selectedItems, onClose }) => {
  const [analysis, setAnalysis] = useState<GeneratedAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState('');
  const { t, language } = useLanguage();

  const handleGenerate = async () => {
    if (selectedItems.length === 0) return;
    setLoading(true);
    try {
      const result = await generateAssessment(selectedItems, prompt, language);
      setAnalysis(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-s border-slate-800 w-full md:w-[600px] shadow-2xl absolute end-0 top-0 z-30 transition-transform transform translate-x-0">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950">
        <div className="flex items-center gap-2">
          <Bot className="text-brand-500" size={20} />
          <h2 className="font-bold text-slate-100">{t.strategicEngine}</h2>
        </div>
        <button onClick={onClose} className="text-slate-500 hover:text-white">✕</button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-700">
        
        {/* Context Selection */}
        <div className="mb-6">
          <h3 className="text-xs font-mono text-slate-500 uppercase mb-2">{t.activeContext} ({selectedItems.length})</h3>
          <div className="space-y-2">
            {selectedItems.map(item => (
              <div key={item.id} className="bg-slate-800/50 p-3 rounded border border-slate-700 flex justify-between items-start">
                <div>
                  <h4 className="text-sm font-medium text-slate-200">{item.title}</h4>
                  <div className="flex gap-2 mt-1">
                    <span className="text-[10px] text-slate-400 font-mono">{item.timestamp.split('T')[0]}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{t.regions[item.region]}</span>
                  </div>
                </div>
                <ConfidenceBadge level={item.confidence} />
              </div>
            ))}
          </div>
        </div>

        {!analysis && (
          <div className="mb-6">
            <label className="block text-xs font-mono text-slate-500 uppercase mb-2">{t.analystPrompt}</label>
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={t.analystPromptPlaceholder}
              className="w-full bg-slate-950 border border-slate-700 rounded p-3 text-sm text-slate-300 focus:border-brand-500 focus:outline-none h-24 mb-4"
            />
            <button 
              onClick={handleGenerate}
              disabled={loading || selectedItems.length === 0}
              className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-2 px-4 rounded flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? <Loader2 className="animate-spin" size={16} /> : <Activity size={16} />}
              {loading ? t.synthesizing : t.generateAssessment}
            </button>
          </div>
        )}

        {/* Results */}
        {analysis && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
            
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-800">
              <div>
                <span className="text-xs text-slate-500 block">{t.confidenceScore}</span>
                <span className={`text-2xl font-mono font-bold ${analysis.confidenceScore > 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {analysis.confidenceScore}%
                </span>
              </div>
              <button onClick={() => setAnalysis(null)} className="text-xs text-brand-400 hover:underline">{t.newAnalysis}</button>
            </div>

            <section>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 mb-2">
                <FileText size={16} className="text-slate-400" /> {t.executiveSummary}
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed bg-slate-800/30 p-3 rounded border border-slate-700/50">
                {analysis.executiveSummary}
              </p>
            </section>

            <section>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 mb-2">
                <TrendingUp size={16} className="text-slate-400" /> {t.strategicAssessment}
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                {analysis.strategicAssessment}
              </p>
            </section>

            <section>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 mb-2">
                <AlertTriangle size={16} className="text-rose-400" /> {t.keyRisks}
              </h3>
              <ul className="space-y-2">
                {analysis.keyRisks.map((risk, idx) => (
                  <li key={idx} className="text-sm text-rose-200/80 ps-4 border-s-2 border-rose-900 bg-rose-900/10 p-2 rounded-e">
                    {risk}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="text-sm font-bold text-slate-100 mb-2">{t.prospectiveScenarios}</h3>
              <div className="grid gap-3">
                {analysis.scenarios.map((scenario, idx) => (
                  <div key={idx} className="bg-slate-800 p-3 rounded border border-slate-700">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-slate-200 text-sm">{scenario.name}</span>
                      <span className="text-xs font-mono bg-slate-950 px-2 py-0.5 rounded text-brand-400">{scenario.probability}</span>
                    </div>
                    <p className="text-xs text-slate-400">{scenario.description}</p>
                  </div>
                ))}
              </div>
            </section>

            <div className="mt-8 pt-4 border-t border-slate-800">
              <p className="text-[10px] text-slate-600 font-mono">
                {t.generatedBy} • VERIFIED SOURCES: {analysis.sourcesUsed.length} • {t.classification}
              </p>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisPanel;