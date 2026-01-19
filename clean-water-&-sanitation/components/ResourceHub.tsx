
import React, { useState } from 'react';
import { getWaterResources } from '../services/geminiService';
import { GroundingSource } from '../types';

const ResourceHub: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{text: string, sources: GroundingSource[]} | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;
    setLoading(true);
    try {
      const data = await getWaterResources(query);
      setResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const suggestKeywords = [
    "How to test water quality at home?",
    "SDG 6 targets and progress 2024",
    "Latest water purification technologies",
    "Impact of sanitation on community health"
  ];

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-blue-700 to-blue-500 p-8 rounded-3xl text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-3xl font-bold mb-4">AquaPulse Knowledge Center</h2>
          <p className="text-blue-100 mb-6">Explore the latest news, research, and guidelines on global clean water and sanitation initiatives powered by real-time Google Search grounding.</p>
          
          <form onSubmit={handleSearch} className="relative group">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything about clean water..."
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 text-white placeholder:text-blue-200 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl">🔍</span>
            <button 
              type="submit"
              disabled={loading}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-white text-blue-600 px-6 py-2 rounded-xl font-bold hover:bg-blue-50 disabled:bg-white/50 transition-colors"
            >
              {loading ? 'Searching...' : 'Explore'}
            </button>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {suggestKeywords.map((kw, i) => (
              <button 
                key={i}
                onClick={() => setQuery(kw)}
                className="text-xs bg-white/10 hover:bg-white/20 border border-white/20 px-3 py-1 rounded-full transition-colors"
              >
                {kw}
              </button>
            ))}
          </div>
        </div>
        <div className="absolute right-[-10%] bottom-[-20%] w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
      </div>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex items-center gap-2 mb-6">
                <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-xs font-bold">AI INSIGHT</span>
                <span className="text-slate-400 text-sm">Grounded via Google Search</span>
              </div>
              <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed whitespace-pre-wrap">
                {result.text}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold mb-4 text-slate-800">Verified Sources</h3>
              <div className="space-y-3">
                {result.sources.length > 0 ? (
                  result.sources.map((source, i) => (
                    <a 
                      key={i} 
                      href={source.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="block p-3 rounded-xl border border-slate-100 hover:bg-slate-50 hover:border-blue-300 transition-all"
                    >
                      <p className="font-semibold text-sm text-slate-800 line-clamp-2">{source.title || "External Source"}</p>
                      <p className="text-xs text-blue-500 mt-1 truncate">{source.uri}</p>
                    </a>
                  ))
                ) : (
                  <p className="text-slate-400 text-sm">No specific source links available.</p>
                )}
              </div>
            </div>

            <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
              <h3 className="font-bold text-blue-800 mb-2">Did you know?</h3>
              <p className="text-sm text-blue-700">
                1 in 3 people worldwide do not have access to safe drinking water. Your reports help close this gap by identifying failing infrastructure in real-time.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResourceHub;
