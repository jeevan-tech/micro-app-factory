import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";

// Ensure the apps directory exists
const appsDir = path.join(process.cwd(), "public", "apps");
if (!fs.existsSync(appsDir)) {
  fs.mkdirSync(appsDir, { recursive: true });
}

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API key is not configured" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const systemPrompt = `You are an expert web developer specializing in visually stunning, responsive, and mobile-first Progressive Web Apps (PWAs). 
Your task is to generate a SINGLE, complete HTML file containing all HTML, CSS, and JavaScript required to build the tool the user requests.
    
CRITICAL RULES:
1. OUTPUT ONLY RAW HTML. Do NOT include markdown blocks (\`\`\`html ... \`\`\`), no explanations, no conversational text.
2. The HTML must contain a <head> with meta viewport tags for mobile responsiveness.
3. Use a beautiful, modern, and premium design (vibrant colors, smooth gradients, subtle animations, clean typography).
4. The application must be fully functional and self-contained. 
5. Do NOT use external CSS or JS dependencies (other than fonts like Google Fonts or icon libraries via CDN like FontAwesome). Use Vanilla CSS and JavaScript enclosed entirely within the HTML file.
6. The app should be centered, mobile-friendly (like a native app layout), and interactive.

User Request: "${prompt}"`;

    const result = await model.generateContent(systemPrompt);
    const textOutput = result.response.text();
    
    // Clean up markdown if the LLM ignores instructions
    const cleanHtml = textOutput.replace(/^```html\n?|```$/gm, "").trim();

    // Generate a unique ID for the app
    const id = crypto.randomBytes(8).toString("hex");
    const filePath = path.join(appsDir, `${id}.html`);
    
    // Write to static directory
    fs.writeFileSync(filePath, cleanHtml);

    return NextResponse.json({ 
      success: true, 
      id,
      url: `/apps/${id}.html` 
    });

  } catch (error: any) {
    console.error("API Error:", error);
    return NextResponse.json({ error: error.message || "Failed to generate app" }, { status: 500 });
  }
}
