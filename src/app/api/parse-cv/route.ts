import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
if (typeof global.DOMMatrix === "undefined") {
  (global as any).DOMMatrix = class DOMMatrix {};
}
if (typeof global.Path2D === "undefined") {
  (global as any).Path2D = class Path2D {};
}
const pdfParse = require("pdf-parse/lib/pdf-parse.js");

// Initialize Gemini AI
const apiKey = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API key is not configured" }, { status: 500 });
    }

    // Read the PDF file
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Parse text from PDF
    const pdfData = await pdfParse(buffer);
    const cvText = pdfData.text;

    if (!cvText || cvText.trim().length === 0) {
      return NextResponse.json({ error: "Could not extract text from the PDF" }, { status: 400 });
    }

    // Prepare Gemini request
    const model = genAI.getGenerativeModel({
      model: "gemini-3-flash-preview",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const prompt = `
    Analyze the following CV text and build a complete, professional portfolio JSON.
    
    Analyze the following CV text and build a complete, professional portfolio JSON for "hakim.resume".
    
    CRITICAL INSTRUCTIONS:
    1. PROFESSIONAL NARRATIVE: Create a compelling professional story. Don't just list facts; build a distinctive identity.
    2. CONTENT LENGTH: Ensure descriptions are BALANCED—neither too short (fragmented) nor too long (rambling). Every sentence must have high impact and clear value.
    3. BIO: Write a distinctive, premium bio that highlights their unique value proposition and professional character (approx. 60-80 words).
    4. EXPERIENCE & PROJECTS: Use sophisticated, action-oriented language. Focus on achievements, technical complexity, and measurable results.
    5. SKILLS: Select and categorize the top 10-15 skills that show both depth and breadth.
    6. TITLE: Create a modern, high-level professional title.
    7. TONE: Premium, authoritative, and distinctive.

    Expected JSON format:
    {
      "name": "",
      "title": "",
      "bio": "",
      "email": "",
      "phone": "",
      "location": "",
      "skills": [],
      "projects": [{"name": "", "description": "", "tech": [], "github": "", "live": ""}],
      "experience": [{"company": "", "role": "", "period": "", "description": ""}],
      "education": [{"institution": "", "degree": "", "period": ""}],
      "social_links": {"github": "", "linkedin": "", "website": ""}
    }

    CV Text:
    ${cvText}
    `;

    let responseText = "";
    try {
      const result = await model.generateContent(prompt);
      responseText = result.response.text();
    } catch (apiError: any) {
      console.warn("Gemini Error, falling back to OpenRouter:", apiError.message);
      const openRouterKey = process.env.OPENROUTER_API_KEY;
      
      if (!openRouterKey) {
        throw new Error("No fallback API key available");
      }
        
        const openRouterResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${openRouterKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://hakim-ai.vercel.app",
            "X-Title": "Portfolio Generator"
          },
          body: JSON.stringify({
            model: "google/gemini-flash-1.5", 
            max_tokens: 800,
            messages: [
              {
                role: "user",
                content: prompt
              }
            ],
            response_format: { type: "json_object" }
          })
        });

        if (!openRouterResponse.ok) {
          const errorData = await openRouterResponse.text();
          throw new Error(`OpenRouter Fallback Failed: ${errorData}`);
        }

        const fallbackResult = await openRouterResponse.json();
        responseText = fallbackResult.choices[0].message.content;
    }
    
    // Attempt to parse to ensure it's valid JSON
    let structuredData;
    try {
      structuredData = JSON.parse(responseText);
    } catch (parseError) {
      console.error("Failed to parse Gemini response as JSON:", parseError);
      
      // Basic auto-repair attempt: extract JSON block if wrapped in markdown
      const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch && jsonMatch[1]) {
        try {
          structuredData = JSON.parse(jsonMatch[1]);
        } catch (e) {
          return NextResponse.json({ error: "Failed to parse data from Gemini API", rawText: responseText }, { status: 500 });
        }
      } else {
        return NextResponse.json({ error: "Failed to parse data from Gemini API", rawText: responseText }, { status: 500 });
      }
    }

    return NextResponse.json({ data: structuredData });

  } catch (error: any) {
    console.error("Error parsing CV:", error);
    return NextResponse.json(
      { error: error.message || "An error occurred while parsing the CV" },
      { status: 500 }
    );
  }
}
