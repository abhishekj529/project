
import { SanitationReport, WaterMetric } from './types';

const STORAGE_KEY = 'aquapulse_data';

export const db = {
  saveReport: (report: SanitationReport) => {
    const data = db.getAll();
    data.reports.push(report);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },
  getReports: (): SanitationReport[] => {
    return db.getAll().reports;
  },
  getAll: () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { reports: [], metrics: [] };
  },
  saveMetric: (metric: WaterMetric) => {
    const data = db.getAll();
    data.metrics.push(metric);
    if (data.metrics.length > 50) data.metrics.shift(); // Keep last 50
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
};
