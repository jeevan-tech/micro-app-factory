/**
 * Micro-App Factory API Engine
 * This file handles the backend communication with the Google Gemini API.
 * It receives a user's prompt, forces Gemini to output purely functional HTML/CSS/JS,
 * and then saves that output as a static HTML file to be served to the frontend.
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";

// Ensure the "public/apps" directory exists when the server starts.
// This is where all the generated HTML apps will be saved and served statically.
const appsDir = path.join(process.cwd(), "public", "apps");
if (!fs.existsSync(appsDir)) {
  fs.mkdirSync(appsDir, { recursive: true });
}

/**
 * Handle POST requests from the frontend containing the user's tool description.
 * @param req The incoming HTTP Request containing a JSON body with a 'prompt' string.
 * @returns A JSON response with the generated file's URL, or an error message.
 */
export async function POST(req: Request) {
  try {
    // 1. Extract the user's request from the payload
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    // 2. Initialise the Gemini API SDK
    // Ensure you have GEMINI_API_KEY in your .env.local file
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API key is not configured" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    // We use gemini-2.5-flash for fast reasoning and code generation
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // 3. Construct the System Prompt
    // This strictly dictates formatting, ensuring it returns ONLY an HTML file
    // without any conversational text or markdown code blocks around it.
    const systemPrompt = `You are a world-class principal frontend engineer and UI/UX designer specializing in creating premium, responsive, and production-grade Progressive Web Apps (PWAs).
Your goal is to build a fully functional, beautiful MVP (Minimum Viable Product) web application based on the user's request.

Deliver a SINGLE, complete, self-contained HTML file enclosing all structures, designs, and interactive logic.

CRITICAL ARCHITECTURAL RULES:
1. OUTPUT ONLY RAW HTML. Do NOT wrap in markdown code blocks (\`\`\`html ... \`\`\`), no preface, no explanations, no postface.
2. MOBILE-FIRST & RESPONSIVE: Place proper viewport metadata in the <head> for adaptive mobile layouts.
3. VISUAL EXCELLENCE (WORLD-CLASS DESIGN):
   - Use Tailwind CSS via CDN: <script src="https://cdn.tailwindcss.com"></script>
   - Incorporate premium aesthetics: clean typography (e.g., Inter font from Google Fonts), smooth gradients, glassmorphism, subtle drop-shadows, and micro-interactions (hover, active states).
   - Use FontAwesome for rich icon representations: <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
   - If the app requests dashboard, analytics, charts, or data visualization, import Chart.js: <script src="https://cdn.jsdelivr.net/npm/chart.js"></script> and render interactive charts.
4. MVP FUNCTIONALITY:
   - The application must be 100% interactive. All buttons, inputs, tabs, and modals must work dynamically.
   - Use vanilla JavaScript state management.
   - Save/load data to and from localStorage where appropriate so that user configurations or logged items persist across page refreshes.
   - Provide toast notifications, progress bars, or active success/error states to ensure a highly polished user experience.

User Request: "${prompt}"`;

    // 4. Call the Gemini API Model
    const result = await model.generateContent(systemPrompt);
    const textOutput = result.response.text();

    // 5. Clean up the output string
    // Occasionally, despite instructions, LLMs wrap code in markdown quotes. We strip them here.
    const cleanHtml = textOutput.replace(/^```html\n?|```$/gm, "").trim();

    // 6. Generate a unique, random filename for the new app (e.g., "a1b2c3d4.html")
    const id = crypto.randomBytes(8).toString("hex");
    const filePath = path.join(appsDir, `${id}.html`);

    // 7. Write the clean HTML output to the local file system inside /public/apps/ (Optional/fallback check)
    try {
      fs.writeFileSync(filePath, cleanHtml);
    } catch (fsErr) {
      console.warn("Failed to write HTML file locally (running in read-only/ephemeral filesystem):", fsErr);
    }

    // 8. Return the URL path and raw HTML to the frontend
    return NextResponse.json({
      success: true,
      id,
      url: `/apps/${id}.html`,
      html: cleanHtml
    });

  } catch (error: unknown) {
    // 9. Handle any API limits, missing keys, or text parsing errors gracefully
    console.error("API Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to generate app";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
