
import { WaterMetric } from './types';

export const INITIAL_METRICS: WaterMetric[] = Array.from({ length: 20 }, (_, i) => ({
  timestamp: new Date(Date.now() - (20 - i) * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  pH: 6.5 + Math.random() * 1.5,
  turbidity: 1 + Math.random() * 4,
  chlorine: 0.2 + Math.random() * 1.8,
  tds: 150 + Math.random() * 350
}));

export const WATER_SAFETY_STANDARDS = {
  pH: { min: 6.5, max: 8.5, unit: '' },
  turbidity: { min: 0, max: 5, unit: 'NTU' },
  chlorine: { min: 0.2, max: 2.0, unit: 'mg/L' },
  tds: { min: 0, max: 500, unit: 'ppm' }
};
