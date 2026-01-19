
import { GoogleGenAI, Type } from "@google/genai";

// Fix: Strictly follow initialization guidelines by using process.env.API_KEY directly
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * MERN Equivalent: A complex backend logic controller for assessing pH safety.
 */
export const evaluatePHSafety = async (ph: number) => {
  const ai = getAI();
  const prompt = `Act as a Water Quality Specialist. Analyze a pH level of ${ph}. 
    Is it "GOOD" or "BAD" according to WHO drinking water standards (6.5 - 8.5)? 
    If BAD, list 2 specific health or infrastructure risks.
    Format your response strictly as: "STATUS: [GOOD/BAD] | REASON: [Your explanation]"`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
  });

  return response.text;
};

export const analyzeSanitationIssue = async (description: string, imageBase64?: string) => {
  const ai = getAI();
  const parts: any[] = [{ text: `Analyze this sanitation issue: "${description}". 
    Assess severity (Low, Medium, High, Critical) and suggest immediate actions.` }];

  if (imageBase64) {
    parts.push({
      inlineData: { mimeType: "image/jpeg", data: imageBase64.split(',')[1] }
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts },
  });

  return response.text;
};

export const getWaterResources = async (query: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: query,
    config: { tools: [{ googleSearch: {} }] }
  });

  return {
    text: response.text,
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title,
      uri: chunk.web?.uri
    })) || []
  };
};

export const searchFacilities = async (lat: number, lng: number) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Find public sanitation facilities near ${lat}, ${lng}`,
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: { retrievalConfig: { latLng: { latitude: lat, longitude: lng } } }
    }
  });

  return {
    text: response.text,
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.maps?.title,
      uri: chunk.maps?.uri
    })) || []
  };
};
