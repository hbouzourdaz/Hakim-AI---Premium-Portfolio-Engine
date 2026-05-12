import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { data, targetLanguage } = await req.json();

    if (!data || !targetLanguage) {
      return NextResponse.json({ error: "Data and targetLanguage are required" }, { status: 400 });
    }

    const languageMap: Record<string, string> = {
      'ar': 'Arabic',
      'fr': 'French',
      'en': 'English'
    };

    const targetLangName = languageMap[targetLanguage] || 'English';

    const prompt = `
      You are an expert professional translator and resume writer. 
      Translate the following JSON portfolio data into ${targetLangName}.
      
      RULES:
      1. ONLY translate the text values of strings.
      2. DO NOT change ANY JSON keys (keep them exactly as they are).
      3. DO NOT change URLs, email addresses, or technical skills (e.g., "React", "Python", "Node.js"). Keep tech terms in English.
      4. Ensure the tone is professional and suitable for a high-end portfolio.
      5. Return ONLY a valid JSON string without any markdown formatting like \`\`\`json.
      
      JSON DATA TO TRANSLATE:
      ${JSON.stringify(data)}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const translatedText = response.text || "{}";
    
    // Clean up potential markdown wrapper from Gemini output
    const cleanJson = translatedText.replace(/^```json/g, '').replace(/```$/g, '').trim();
    
    const translatedData = JSON.parse(cleanJson);

    return NextResponse.json(translatedData);

  } catch (error) {
    console.error("Translation error:", error);
    return NextResponse.json({ error: "Failed to translate content" }, { status: 500 });
  }
}
