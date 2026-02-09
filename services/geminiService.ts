import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedAnalysis, IntelligenceItem, Region, ReportType, ConfidenceLevel } from "../types";

// Helper function to safely get the API key
const getApiKey = (): string => {
  try {
    // Check global scope first (some environments attach it to window)
    // @ts-ignore
    if (typeof window !== 'undefined' && window.env && window.env.API_KEY) {
       // @ts-ignore
       return window.env.API_KEY;
    }
    // Check standard process.env (Vercel/Node)
    if (typeof process !== 'undefined' && process.env) {
      return process.env.API_KEY || '';
    }
  } catch (e) {
    console.warn("Environment variable access failed", e);
  }
  return '';
};

export const generateAssessment = async (
  contextData: IntelligenceItem[],
  userPrompt?: string,
  language: string = 'en'
): Promise<GeneratedAnalysis> => {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    console.error("API Key is missing. Assessment generation aborted.");
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey });

  // 1. Construct the context
  const contextString = contextData.map(item => 
    `[ID: ${item.id}] Date: ${item.timestamp}, Region: ${item.region}, Type: ${item.type}, Impact: ${item.impactScore}/100\nTitle: ${item.title}\nSummary: ${item.summary}\nSources: ${item.sources.map(s => s.name).join(', ')}`
  ).join('\n---\n');

  const systemInstruction = `
    You are a Senior Strategic Analyst for an elite geopolitical intelligence agency.
    Your objective is to produce a high-fidelity intelligence assessment based STRICTLY on the provided OSINT data.
    
    GUIDELINES:
    1. RELIABILITY: Do not invent facts. Only use the provided context.
    2. TONE: Professional, detached, analytical (Military/Intelligence style).
    3. STRUCTURE: Executive Summary, Strategic Assessment, Risks, Scenarios.
    4. CONFIDENCE: explicitly state your confidence based on source reliability.
    5. LANGUAGE: The output MUST be in the '${language}' language. However, the JSON keys must remain in English.
    6. No markdown code blocks in the JSON output.
  `;

  const prompt = userPrompt 
    ? `User Inquiry: "${userPrompt}"\n\nBased on the following intelligence reports:\n${contextString}`
    : `Synthesize a strategic assessment based on these recent intelligence reports:\n${contextString}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveSummary: { type: Type.STRING, description: `A concise summary of the situation in ${language}.` },
            strategicAssessment: { type: Type.STRING, description: `Deep dive analysis of implications in ${language}.` },
            keyRisks: { type: Type.ARRAY, items: { type: Type.STRING }, description: `List of potential risks in ${language}.` },
            scenarios: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: `Name of the scenario in ${language}` },
                  probability: { type: Type.STRING, description: `Probability (Low/Med/High) in ${language}` },
                  description: { type: Type.STRING, description: `Scenario description in ${language}` }
                }
              }
            },
            sourcesUsed: { type: Type.ARRAY, items: { type: Type.STRING } },
            confidenceScore: { type: Type.NUMBER, description: "A number between 0 and 100" }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as GeneratedAnalysis;

  } catch (error) {
    console.error("AI Generation Error:", error);
    return {
      executiveSummary: "Unable to generate assessment due to connection error.",
      strategicAssessment: "Please verify API Key and network connection.",
      keyRisks: [],
      scenarios: [],
      sourcesUsed: [],
      confidenceScore: 0
    };
  }
};

export const fetchLiveIntel = async (language: string = 'en'): Promise<IntelligenceItem[]> => {
    const apiKey = getApiKey();
    
    if (!apiKey) {
      console.warn("No API Key found. Returning empty list to prevent crash.");
      return [];
    }

    const ai = new GoogleGenAI({ apiKey });
    const now = new Date();
    const twoDaysAgo = new Date(now.getTime() - (48 * 60 * 60 * 1000));
    const dateString = now.toLocaleDateString();
    
    const prompt = `
      Perform a Google Search for the top 5 most critical geopolitical security events from the last 24 hours.
      Date Context: Today is ${dateString}.
      
      STRICT FILTERS:
      1. EXCLUDE events older than 48 hours (older than ${twoDaysAgo.toLocaleDateString()}).
      2. EXCLUDE future events, predictions, or dates (e.g., 2026, 2030).
      3. Specifically check for any recent tensions regarding Algeria and Morocco (ONLY if within last 48h).
      4. DO NOT generate fake scenarios. Only real news.
      
      Return a list of 5 to 7 items.
      Translate the content to: ${language}.
      
      Format each item STRICTLY as a JSON object inside a JSON Array.
      Example structure:
      [
        {
          "title": "Title here",
          "summary": "Short summary here",
          "region": "Middle East",
          "type": "SITREP",
          "coordinates": {"lat": 33.0, "lng": 44.0},
          "impactScore": 85
        }
      ]
      
      For 'region', use one of: Global, Eastern Europe, Middle East, Indo-Pacific, Africa (Sahel), North Africa, Latin America.
      For 'type', use one of: SITREP, FLASH, DEEP_DIVE.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }]
            }
        });

        const text = response.text;
        if (!text) return [];

        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (!jsonMatch) return [];

        const parsedData = JSON.parse(jsonMatch[0]);
        
        return parsedData.map((item: any, index: number) => ({
            id: `live-${Date.now()}-${index}`,
            title: item.title,
            summary: item.summary,
            timestamp: new Date().toISOString(),
            region: mapRegion(item.region),
            coordinates: item.coordinates || { lat: 0, lng: 0 },
            type: mapType(item.type),
            confidence: ConfidenceLevel.VERIFIED,
            sources: [{ id: 'google-search', name: 'Live Web Search', type: 'GOV', reliabilityScore: 90 }],
            tags: ['Live', 'OSINT'],
            impactScore: item.impactScore || 50
        }));

    } catch (error) {
        console.error("Live Fetch Error:", error);
        return [];
    }
};

const mapRegion = (str: string): Region => {
    const s = str ? str.toLowerCase() : '';
    if (s.includes('north') && s.includes('africa')) return Region.NORTH_AFRICA;
    if (s.includes('sahel')) return Region.AFRICA_SAHEL;
    if (s.includes('middle')) return Region.MIDDLE_EAST;
    if (s.includes('europe')) return Region.EAST_EUROPE;
    if (s.includes('pacific') || s.includes('asia')) return Region.INDO_PACIFIC;
    if (s.includes('latin') || s.includes('south america')) return Region.LATAM;
    return Region.GLOBAL;
};

const mapType = (str: string): ReportType => {
    const s = str ? str.toUpperCase() : '';
    if (s.includes('FLASH')) return ReportType.FLASH;
    if (s.includes('PREDICTIVE')) return ReportType.PREDICTIVE;
    if (s.includes('DEEP')) return ReportType.DEEP_DIVE;
    return ReportType.SITREP;
};