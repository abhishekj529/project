
import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import ReportForm from './components/ReportForm';
import MapComponent from './components/MapComponent';
import ResourceHub from './components/ResourceHub';
import { AppTab, WaterMetric } from './types';
import { INITIAL_METRICS } from './constants';
import { db } from './db';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DASHBOARD);
  const [metrics, setMetrics] = useState<WaterMetric[]>(INITIAL_METRICS);

  // MERN-style: Synchronize frontend with "database" on mount
  useEffect(() => {
    const saved = db.getAll();
    if (saved.metrics.length > 0) {
      setMetrics(saved.metrics);
    }
  }, []);

  // Simulate Real-time WebSocket connection for sensor data
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => {
        const last = prev[prev.length - 1];
        const newMetric: WaterMetric = {
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          pH: Math.max(0, Math.min(14, last.pH + (Math.random() - 0.5) * 0.1)),
          turbidity: Math.max(0, last.turbidity + (Math.random() - 0.5) * 0.2),
          chlorine: Math.max(0, last.chlorine + (Math.random() - 0.5) * 0.05),
          tds: Math.max(50, last.tds + (Math.random() - 0.5) * 5)
        };
        db.saveMetric(newMetric);
        return [...prev.slice(1), newMetric];
      });
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
              {activeTab === AppTab.DASHBOARD && 'Global Water Monitor'}
              {activeTab === AppTab.REPORT && 'Incident Command'}
              {activeTab === AppTab.MAP && 'Facility Locator'}
              {activeTab === AppTab.RESOURCES && 'SDG 6 Library'}
            </h1>
            <p className="text-slate-500 font-medium mt-1">
              {activeTab === AppTab.DASHBOARD ? 'Real-time sensor data from local nodes.' : 'Empowering communities through data and AI.'}
            </p>
          </div>
          <div className="flex gap-2">
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-100 text-xs font-bold">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
              Live Node: NYC-01
            </div>
            <div className="px-4 py-2 bg-white text-slate-600 rounded-2xl border border-slate-200 text-xs font-bold shadow-sm">
              v2.4.0-Stable
            </div>
          </div>
        </header>

        <div className="animate-in fade-in slide-in-from-bottom-2 duration-700">
          {activeTab === AppTab.DASHBOARD && <Dashboard metrics={metrics} />}
          {activeTab === AppTab.REPORT && <ReportForm />}
          {activeTab === AppTab.MAP && <MapComponent />}
          {activeTab === AppTab.RESOURCES && <ResourceHub />}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-black shadow-lg shadow-blue-200">A</div>
              <div>
                <span className="text-slate-900 font-black block leading-none">AquaPulse</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Enterprise Water Intelligence</span>
              </div>
            </div>
            <p className="text-slate-400 text-sm text-center">
              A real-time project aligning with UN Sustainable Development Goal 6.
            </p>
            <div className="flex gap-6 justify-center md:justify-end text-slate-500 font-bold text-xs uppercase tracking-widest">
              <a href="#" className="hover:text-blue-600 transition-colors">Safety Code</a>
              <a href="#" className="hover:text-blue-600 transition-colors">API Docs</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
