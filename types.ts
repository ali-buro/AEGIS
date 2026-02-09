export enum ConfidenceLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  VERIFIED = 'VERIFIED'
}

export enum ReportType {
  SITREP = 'SITREP', // Situation Report
  FLASH = 'FLASH',   // Urgent/Breaking
  DEEP_DIVE = 'DEEP_DIVE', // Strategic Analysis
  PREDICTIVE = 'PREDICTIVE' // Future Outlook
}

export enum Region {
  GLOBAL = 'Global',
  EAST_EUROPE = 'Eastern Europe',
  MIDDLE_EAST = 'Middle East',
  INDO_PACIFIC = 'Indo-Pacific',
  AFRICA_SAHEL = 'Africa (Sahel)',
  NORTH_AFRICA = 'North Africa',
  LATAM = 'Latin America'
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Source {
  id: string;
  name: string;
  type: 'GOV' | 'NGO' | 'MEDIA' | 'SATELLITE' | 'SOCIAL_VERIFIED';
  reliabilityScore: number; // 0-100
  url?: string;
}

export interface IntelligenceItem {
  id: string;
  title: string;
  summary: string;
  timestamp: string;
  region: Region;
  coordinates: Coordinates;
  type: ReportType;
  confidence: ConfidenceLevel;
  sources: Source[];
  tags: string[];
  impactScore: number; // 0-100 (Intensity)
}

export interface GenerationRequest {
  contextIds: string[];
  prompt: string;
  focusArea: string;
}

export interface GeneratedAnalysis {
  executiveSummary: string;
  strategicAssessment: string;
  keyRisks: string[];
  scenarios: {
    name: string;
    probability: string;
    description: string;
  }[];
  sourcesUsed: string[];
  confidenceScore: number;
}