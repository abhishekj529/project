
import React, { useState, useRef } from 'react';
import { analyzeSanitationIssue } from '../services/geminiService';
import { SanitationReport } from '../types';

const ReportForm: React.FC = () => {
  const [description, setDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [reports, setReports] = useState<SanitationReport[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description && !image) return;

    setIsAnalyzing(true);
    try {
      const analysis = await analyzeSanitationIssue(description, image || undefined);
      
      const newReport: SanitationReport = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        location: 'Current Location',
        description,
        imageUrl: image || undefined,
        aiAnalysis: analysis,
        severity: analysis?.toLowerCase().includes('critical') ? 'critical' : 
                  analysis?.toLowerCase().includes('high') ? 'high' : 'medium',
        status: 'pending'
      };

      setReports([newReport, ...reports]);
      setDescription('');
      setImage(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      console.error("AI Analysis failed:", error);
      alert("Failed to analyze report. Please check your connection.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 sticky top-24">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <span className="text-2xl">🚨</span> Report Sanitation Issue
          </h2>
          <p className="text-slate-500 text-sm mb-6">
            Describe the problem or upload a photo. Our AI will assess the severity and notify relevant authorities.
          </p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Issue Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Broken water pipe near the park, or discolored water flowing from tap..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[120px]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Upload Photo (Optional)</label>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>

            {image && (
              <div className="relative rounded-xl overflow-hidden h-32 bg-slate-100">
                <img src={image} alt="Preview" className="w-full h-full object-cover" />
                <button 
                  type="button"
                  onClick={() => setImage(null)}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full text-xs"
                >
                  ✕
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isAnalyzing || (!description && !image)}
              className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
            >
              {isAnalyzing ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing...
                </span>
              ) : 'Submit Report'}
            </button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-6">
        <h3 className="text-xl font-bold text-slate-800">Recent Reports</h3>
        {reports.length === 0 ? (
          <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center text-slate-400">
            No active reports in your area. Use the form to report issues.
          </div>
        ) : (
          reports.map((report) => (
            <div key={report.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 overflow-hidden">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <span className={`w-3 h-3 rounded-full ${
                    report.severity === 'critical' ? 'bg-red-500' : 
                    report.severity === 'high' ? 'bg-orange-500' : 'bg-yellow-500'
                  }`} />
                  <span className="font-bold text-slate-900 capitalize">{report.severity} Severity</span>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(report.timestamp).toLocaleString()}
                </span>
              </div>
              
              <div className="flex flex-col md:flex-row gap-6">
                {report.imageUrl && (
                  <div className="md:w-1/3 h-48 rounded-xl overflow-hidden bg-slate-100">
                    <img src={report.imageUrl} alt="Report Issue" className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="flex-1">
                  <p className="text-slate-800 font-medium mb-4 italic">"{report.description}"</p>
                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                    <h4 className="text-blue-800 font-bold text-sm mb-2 uppercase tracking-wider">AI Assessment</h4>
                    <p className="text-blue-700 text-sm whitespace-pre-wrap">{report.aiAnalysis}</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full">Status: {report.status}</span>
                <button className="text-blue-600 text-sm font-semibold hover:underline">Track Resolution →</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReportForm;
