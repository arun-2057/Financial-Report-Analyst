
import { GoogleGenAI, Type, Chat } from "@google/genai";
import type { AnalysisResult } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "A concise, professional summary of the company's financial performance based on the report. Should be about 3-4 sentences long."
    },
    keyMetrics: {
      type: Type.ARRAY,
      description: "A list of key financial metrics found in the report.",
      items: {
        type: Type.OBJECT,
        properties: {
          metric: { type: Type.STRING, description: "Name of the financial metric (e.g., 'Total Revenue', 'Net Income')." },
          value: { type: Type.STRING, description: "The value of the metric, including currency and period (e.g., '$1.2B for Q4 2023')." },
          commentary: { type: Type.STRING, description: "A brief comment on the metric's significance or trend if available (e.g., 'Up 5% YoY')." }
        },
        required: ["metric", "value"],
      }
    },
    revenueTrends: {
      type: Type.ARRAY,
      description: "Analysis of major revenue streams and their trends.",
      items: {
        type: Type.OBJECT,
        properties: {
          stream: { type: Type.STRING, description: "The name of the revenue stream or product line." },
          value: { type: Type.STRING, description: "The revenue value for this stream." },
          commentary: { type: Type.STRING, description: "A brief analysis of this stream's performance or trend." }
        },
        required: ["stream", "value", "commentary"],
      }
    }
  },
  required: ["summary", "keyMetrics", "revenueTrends"],
};

export async function getInitialAnalysis(reportText: string): Promise<AnalysisResult> {
  const prompt = `
    As an expert financial analyst AI, your task is to analyze the provided text from a financial report.
    Thoroughly examine the text and extract key financial data.
    Provide a structured summary of the report. If a specific metric or trend is not present, omit it from the result.
    Do not invent any data. Base your entire analysis strictly on the text provided.

    Financial Report Text:
    ---
    ${reportText}
    ---
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: analysisSchema,
        temperature: 0.2,
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as AnalysisResult;
  } catch (error) {
    console.error("Error during Gemini API call:", error);
    throw new Error("Failed to get analysis from AI. The model may have returned an invalid format.");
  }
}

export function createChat(reportText: string): Chat {
  const systemInstruction = `You are a helpful financial analyst assistant. Answer questions based ONLY on the financial report text provided below. Do not use external knowledge. If the answer is not in the report, state that the information is not available in the provided document. Keep your answers concise and professional.

  Financial Report Context:
  ---
  ${reportText}
  ---
  `;
  
  return ai.chats.create({
    model: 'gemini-2.5-pro',
    config: {
      systemInstruction,
    },
  });
}
