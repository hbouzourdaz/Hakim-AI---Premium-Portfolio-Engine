import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

export async function POST(request: NextRequest) {
  try {
    const { prompt, currentData } = await request.json();

    if (!prompt) {
      return NextResponse.json({ error: "No prompt provided" }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-3-flash-preview",
      generationConfig: { responseMimeType: "application/json" },
    });

    const aiPrompt = `
      You are an expert resume and portfolio editor. 
      The user has the following portfolio data: ${JSON.stringify(currentData)}
      
      User Request: "${prompt}"
      
      Your task is to update the portfolio data based on the user's request. 
      - If the user asks for tone changes (e.g., "more professional", "more creative"), apply it to the bio, titles, and descriptions.
      - If the user asks for specific improvements, focus on those.
      - ALWAYS return the ENTIRE updated JSON object in the exact same format.
      - Keep the data consistent and high-quality.
      - Do not change names or contact info unless explicitly asked.

      Return ONLY the updated JSON.
    `;

    let responseText = "";
    try {
      const result = await model.generateContent(aiPrompt);
      responseText = result.response.text();
    } catch (apiError: any) {
       console.warn("Gemini Error, falling back to OpenRouter:", apiError.message);
       const openRouterKey = process.env.OPENROUTER_API_KEY;
       
       if (!openRouterKey) {
         throw new Error("No fallback AI key available");
       }
       
       const openRouterResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
         method: "POST",
         headers: {
           "Authorization": `Bearer ${openRouterKey}`,
           "Content-Type": "application/json",
           "HTTP-Referer": "https://hakim-ai.vercel.app",
           "X-Title": "Portfolio AI Assistant"
         },
         body: JSON.stringify({
           model: "google/gemini-flash-1.5", 
           max_tokens: 800,
           messages: [{ role: "user", content: aiPrompt }],
           response_format: { type: "json_object" }
         })
       });

       if (!openRouterResponse.ok) {
         const errText = await openRouterResponse.text();
         console.error("OpenRouter Error Detail:", errText);
         throw new Error(`AI Fallback failed: ${errText}`);
       }
       const fallbackData = await openRouterResponse.json();
       responseText = fallbackData.choices[0].message.content;
    }
    
    let updatedData;
    try {
      updatedData = JSON.parse(responseText);
    } catch (e) {
      // Cleanup markdown if needed
      const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch && jsonMatch[1]) {
        updatedData = JSON.parse(jsonMatch[1]);
      } else {
        throw new Error("AI returned invalid JSON");
      }
    }

    return NextResponse.json({ data: updatedData });

  } catch (error: any) {
    console.error("AI Assist Error:", error);
    return NextResponse.json({ error: error.message || "Failed to process AI request" }, { status: 500 });
  }
}
