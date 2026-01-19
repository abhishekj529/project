
export interface WaterMetric {
  timestamp: string;
  pH: number;
  turbidity: number;
  chlorine: number;
  tds: number; // Total Dissolved Solids
}

export interface SanitationReport {
  id: string;
  timestamp: number;
  location: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'investigating' | 'resolved';
  imageUrl?: string;
  aiAnalysis?: string;
}

export interface GroundingSource {
  title?: string;
  uri?: string;
}

export enum AppTab {
  DASHBOARD = 'dashboard',
  MAP = 'map',
  REPORT = 'report',
  RESOURCES = 'resources'
}
