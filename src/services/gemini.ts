import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getClimateData() {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: "Provide the latest statistics and information about climate change, including greenhouse gas concentrations (CO2, Methane, Nitrous Oxide), global carbon emissions (annual), sea level rise rates (mm/year and total since 1880), and ozone layer status (Dobson Units, hole size, recovery status). Also include a brief explanation of each. Format the data as JSON with properties: ghg (array of {name, value, unit, description}), emissions (array of {year, value, unit}), seaLevel (value, unit, rate, totalRiseSince1880, description), ozone (status, value, unit, holeSize, recoveryStatus, description).",
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json"
    },
  });

  try {
    const data = JSON.parse(response.text || "{}");
    return {
      ghg: data.ghg || [],
      emissions: data.emissions || [],
      seaLevel: data.seaLevel || { value: 0, unit: '', rate: '', totalRiseSince1880: '', description: '' },
      ozone: data.ozone || { status: 'Unknown', value: 0, unit: '', holeSize: '', recoveryStatus: '', description: '' }
    };
  } catch (e) {
    console.error("Failed to parse climate data", e);
    return {
      ghg: [],
      emissions: [],
      seaLevel: { value: 0, unit: '', rate: '', totalRiseSince1880: '', description: '' },
      ozone: { status: 'Error', value: 0, unit: '', holeSize: '', recoveryStatus: '', description: 'Failed to load data' }
    };
  }
}

export async function getClimateInsights(topic: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Provide detailed information and insights about ${topic} in the context of climate change. Include ratios, trends, and actionable data.`,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });
  return response.text;
}
