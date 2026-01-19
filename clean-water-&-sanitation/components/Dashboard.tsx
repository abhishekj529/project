
import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { WaterMetric } from '../types';
import { evaluatePHSafety } from '../services/geminiService';

interface DashboardProps {
  metrics: WaterMetric[];
}

const Dashboard: React.FC<DashboardProps> = ({ metrics }) => {
  const [userPh, setUserPh] = useState<string>('7.0');
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const latest = metrics[metrics.length - 1];

  const handleCheckPh = async () => {
    const val = parseFloat(userPh);
    if (isNaN(val)) return;
    setIsAnalyzing(true);
    try {
      const result = await evaluatePHSafety(val);
      setAnalysis(result || "Unable to analyze.");
    } catch (e) {
      setAnalysis("Error connecting to water analysis backend.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getStatusColor = (text: string) => {
    if (text.includes('GOOD')) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    if (text.includes('BAD')) return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
    return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
  };

  return (
    <div className="space-y-6">
      {/* Real-time Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Live pH', val: latest.pH, unit: '', icon: '🧪', ok: latest.pH >= 6.5 && latest.pH <= 8.5 },
          { label: 'Turbidity', val: latest.turbidity, unit: 'NTU', icon: '🌊', ok: latest.turbidity <= 5 },
          { label: 'Chlorine', val: latest.chlorine, unit: 'mg/L', icon: '🫧', ok: latest.chlorine >= 0.2 },
          { label: 'TDS', val: latest.tds, unit: 'ppm', icon: '💎', ok: latest.tds <= 500 },
        ].map((card, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-blue-50 rounded-2xl text-2xl">{card.icon}</div>
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${card.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                {card.ok ? 'SAFE' : 'ACTION REQUIRED'}
              </span>
            </div>
            <p className="text-slate-500 text-sm font-medium">{card.label}</p>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-slate-900">{card.val.toFixed(2)}</span>
              <span className="text-slate-400 text-sm font-bold">{card.unit}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Charts Section */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="text-xl font-bold mb-8 text-slate-800 flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></span>
            Live Quality Streams
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics}>
                <defs>
                  <linearGradient id="colorPh" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="timestamp" hide />
                <YAxis />
                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                <Area type="monotone" dataKey="pH" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorPh)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* The Requested pH Checker Tool */}
        <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-2xl flex flex-col">
          <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
            <span className="text-blue-400">⚡</span> pH Safety Lab
          </h3>
          <p className="text-slate-400 text-sm mb-8">Test any water source pH value instantly.</p>
          
          <div className="space-y-6 flex-grow">
            <div className="relative">
              <input 
                type="range" min="0" max="14" step="0.1" 
                value={userPh} 
                onChange={(e) => setUserPh(e.target.value)}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-bold uppercase tracking-widest">
                <span>Acidic</span>
                <span>Neutral</span>
                <span>Alkaline</span>
              </div>
            </div>

            <div className="flex items-center justify-between py-4 border-y border-slate-800">
              <div className="text-4xl font-black text-white">{userPh} <span className="text-sm text-slate-500">pH</span></div>
              <button 
                onClick={handleCheckPh}
                disabled={isAnalyzing}
                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-2xl font-bold transition-all disabled:opacity-50"
              >
                {isAnalyzing ? 'Analyzing...' : 'Analyze Now'}
              </button>
            </div>

            {analysis && (
              <div className={`p-5 rounded-2xl border text-sm leading-relaxed animate-in fade-in slide-in-from-top-4 ${getStatusColor(analysis)}`}>
                <p className="font-bold mb-1">
                  {analysis.split('|')[0]}
                </p>
                <p className="opacity-80">
                  {analysis.split('|')[1] || "Evaluation complete."}
                </p>
              </div>
            )}
          </div>
          
          <div className="mt-8 flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/5">
            <div className="text-xl">ℹ️</div>
            <p className="text-[10px] text-slate-400">WHO Standard for drinking water is 6.5 to 8.5. Values outside this can cause pipe corrosion or heavy metal leaching.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
