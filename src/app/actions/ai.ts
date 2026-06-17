"use server";

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateHeadline(content: string) {
  if (!process.env.GEMINI_API_KEY) {
    return { success: false, error: "GEMINI_API_KEY is not set in the environment variables. Please add it to your .env file." };
  }
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a catchy, professional newspaper headline in Hindi for the following article content. Only return the headline text without any quotes or extra text.\n\nContent:\n${content}`,
    });
    return { success: true, text: response.text };
  } catch (error: any) {
    console.error("AI Error:", error);
    return { success: false, error: error.message || "Failed to generate headline" };
  }
}

export async function summarizeNotes(notes: string) {
  if (!process.env.GEMINI_API_KEY) {
    return { success: false, error: "GEMINI_API_KEY is not set in the environment variables. Please add it to your .env file." };
  }
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Convert the following raw reporter notes into a cohesive, professional news article paragraph in Hindi. Keep it objective and formal.\n\nNotes:\n${notes}`,
    });
    return { success: true, text: response.text };
  } catch (error: any) {
    console.error("AI Error:", error);
    return { success: false, error: error.message || "Failed to summarize notes" };
  }
}

export async function translateToHindi(text: string) {
  if (!process.env.GEMINI_API_KEY) {
    return { success: false, error: "GEMINI_API_KEY is not set in the environment variables. Please add it to your .env file." };
  }
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Translate the following English text to professional newspaper-style Hindi.\n\nText:\n${text}`,
    });
    return { success: true, text: response.text };
  } catch (error: any) {
    console.error("AI Error:", error);
    return { success: false, error: error.message || "Failed to translate text" };
  }
}

export async function askAssistant(prompt: string) {
  if (!process.env.GEMINI_API_KEY) {
    return { success: false, error: "GEMINI_API_KEY is not set in the environment variables. Please add it to your .env file." };
  }
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are an expert journalism AI assistant for 'Regional Reporter', a Hindi newspaper. Respond concisely and professionally in Hindi or English depending on the prompt.\n\nPrompt:\n${prompt}`,
    });
    return { success: true, text: response.text };
  } catch (error: any) {
    console.error("AI Error:", error);
    return { success: false, error: error.message || "Failed to get AI response" };
  }
}
