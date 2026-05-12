import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

export async function POST(request: NextRequest) {
  try {
    const { username } = await request.json();

    if (!username) {
      return NextResponse.json({ error: "No GitHub username provided" }, { status: 400 });
    }

    // 1. Fetch GitHub User Profile
    const userRes = await fetch(`https://api.github.com/users/${username}`, {
      headers: {
        "User-Agent": "Portfolio-Generator-App",
        ...(process.env.GITHUB_TOKEN && { Authorization: `token ${process.env.GITHUB_TOKEN}` })
      }
    });

    if (!userRes.ok) {
      return NextResponse.json({ error: "GitHub user not found or API rate limit exceeded" }, { status: 404 });
    }
    const userData = await userRes.json();

    // 2. Fetch GitHub Repositories
    const reposRes = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, {
      headers: {
        "User-Agent": "Portfolio-Generator-App",
        ...(process.env.GITHUB_TOKEN && { Authorization: `token ${process.env.GITHUB_TOKEN}` })
      }
    });
    
    let reposData = [];
    if (reposRes.ok) {
      reposData = await reposRes.json();
    }

    // Filter out forks and map relevant data
    const ownRepos = reposData.filter((repo: any) => !repo.fork);
    
    // Sort by stars and pick top 10 to keep prompt size manageable
    const topRepos = ownRepos.sort((a: any, b: any) => b.stargazers_count - a.stargazers_count).slice(0, 10);

    const extractedRepos = topRepos.map((repo: any) => ({
      name: repo.name,
      description: repo.description || "",
      language: repo.language || "",
      stars: repo.stargazers_count,
      url: repo.html_url,
      homepage: repo.homepage || ""
    }));

    // Calculate most used languages across all own repos
    const languageCounts: Record<string, number> = {};
    ownRepos.forEach((repo: any) => {
      if (repo.language) {
        languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
      }
    });
    const topLanguages = Object.entries(languageCounts)
      .sort((a, b) => b[1] - a[1])
      .map(entry => entry[0])
      .slice(0, 6);

    // 3. Construct Context String for Gemini
    const githubContext = `
GitHub Profile for: ${userData.name || userData.login}
Bio: ${userData.bio || ""}
Company: ${userData.company || ""}
Location: ${userData.location || ""}
Email: ${userData.email || ""}
Blog/Website: ${userData.blog || ""}
Top Languages Used: ${topLanguages.join(", ")}

Top Projects/Repositories:
${extractedRepos.map((r: any) => `
- Name: ${r.name}
  Description: ${r.description}
  Main Language: ${r.language}
  Stars: ${r.stars}
  URL: ${r.url}
  Live Demo: ${r.homepage}`).join("\n")}
`;

    // 4. Send to Gemini/OpenRouter to structure into JSON
    const prompt = `
    Analyze the following GitHub profile data and build a professional portfolio JSON.
    
    Analyze the following GitHub profile data and build a professional portfolio JSON for "hakim.resume".
    
    CRITICAL INSTRUCTIONS:
    1. SMART FILLING: In addition to technical data, infer professional strengths and create a distinctive narrative.
    2. CONTENT QUALITY: Descriptions must be professional, clear, and distinctive. Avoid generic text. Use high-impact verbs.
    3. BALANCED LENGTH: Provide enough detail to be impressive but keep it clean. Aim for a "Premium Minimalist" feel.
    4. BIO: Write a sophisticated bio that summarizes their tech focus and engineering philosophy (approx. 60-80 words).
    5. PROJECTS: For each repo, write a 2-3 sentence description that explains the "Why" and "How" (tech stack + impact).
    6. SKILLS: Identify a robust set of 12-15 technical skills inferred from the repositories and user data.
    7. TITLE: Create a sharp, authoritative professional title.
    8. TONE: Professional, technical, and high-end.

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

    GitHub Data:
    ${githubContext}
    `;

    const model = genAI.getGenerativeModel({
      model: "gemini-3-flash-preview",
      generationConfig: { responseMimeType: "application/json" },
    });

    let responseText = "";
    try {
      const result = await model.generateContent(prompt);
      responseText = result.response.text();
      console.log("Gemini Response Success:", responseText.substring(0, 100));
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
            messages: [{ role: "user", content: prompt }],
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

    let structuredData;
    try {
      structuredData = JSON.parse(responseText);
      // Ensure github link is set
      if (structuredData.social_links) {
        structuredData.social_links.github = `https://github.com/${username}`;
      } else {
        structuredData.social_links = { github: `https://github.com/${username}`, linkedin: "", website: "" };
      }
    } catch (parseError) {
      // Basic auto-repair attempt
      const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch && jsonMatch[1]) {
        structuredData = JSON.parse(jsonMatch[1]);
      } else {
        console.error("JSON Parse Error. Raw text:", responseText);
        throw new Error("Failed to parse data from Gemini API");
      }
    }

    return NextResponse.json({ data: structuredData });

  } catch (error: any) {
    console.error("Error parsing GitHub:", error);
    return NextResponse.json({ error: error.message || "An error occurred while parsing GitHub data" }, { status: 500 });
  }
}
