import { IntelligenceItem } from './types';
import { Language } from './contexts/LanguageContext';

export const MOCK_API_DELAY = 800;
// 10 minutes in milliseconds
export const REFRESH_INTERVAL = 1000 * 60 * 10; 

export const MOCK_SOURCES = [
  { id: 's1', name: 'Reuters', type: 'MEDIA', reliabilityScore: 95 },
  { id: 's2', name: 'Institute for the Study of War', type: 'NGO', reliabilityScore: 92 },
  { id: 's3', name: 'Sentinel-2 Satellite Imagery', type: 'SATELLITE', reliabilityScore: 99 },
  { id: 's4', name: 'Local Gov Official Statement', type: 'GOV', reliabilityScore: 75 },
  { id: 's5', name: 'OSINT Aggregator Alpha', type: 'SOCIAL_VERIFIED', reliabilityScore: 60 },
  { id: 's6', name: 'Maghreb Confidential', type: 'MEDIA', reliabilityScore: 88 },
  { id: 's7', name: 'FlightRadar24', type: 'SOCIAL_VERIFIED', reliabilityScore: 95 },
] as const;

// Helper function to generate unique IDs for live items if needed
export const generateId = (prefix: string = 'live'): string => {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};