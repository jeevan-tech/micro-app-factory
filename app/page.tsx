"use client";

import { useState } from "react";
import { Sparkles, Loader2, Smartphone, ExternalLink, RefreshCcw, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Main Landing Page Component for the Micro-App Factory.
 * 
 * This component renders the UI where users describe their desired app.
 * It manages the state for taking the user's prompt, triggering the API route, 
 * handling errors, and eventually displaying the finished generated Progressive Web App in an iframe.
 * 
 * @returns React Element (The main UI)
 */
export default function Home() {
  // State to hold the description the user types into the text box
  const [prompt, setPrompt] = useState("");

  // State to manage the loading animation and prevent multiple submissions
  const [isGenerating, setIsGenerating] = useState(false);

  // State to store the URL of the generated app returned by the backend API
  const [appUrl, setAppUrl] = useState<string | null>(null);

  // State to store the raw HTML of the generated app for inline streaming via srcDoc
  const [appHtml, setAppHtml] = useState<string | null>(null);

  // State to display any errors (e.g., Invalid API Keys, network issues)
  const [error, setError] = useState<string | null>(null);

  /**
   * Triggers the backend generation process.
   * Sends the user's prompt to the Next.js API route (`/api/generate`), 
   * awaits the result, and sets the URL of the newly created app iframe preview.
   */
  const handleGenerate = async () => {
    // 1. Validate: Prevent submission if the text box is empty
    if (!prompt.trim()) return;

    // 2. Set UI State: Show loading indicators and clear any previous apps/errors
    setIsGenerating(true);
    setAppUrl(null);
    setAppHtml(null);
    setError(null);

    try {
      // 3. API Request: Call our backend /api/generate route
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      // 4. Error Handling: Check if the backend threw an error (e.g. invalid Gemini key)
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate app");
      }

      // 5. Success: The backend returned a URL path and raw HTML
      setAppHtml(data.html);
      setAppUrl(data.url || `/apps/${data.id}.html`);
    } catch (err: unknown) {
      // 6. Catch block: Display the error message in the UI so the user knows what went wrong.
      setError(err instanceof Error ? err.message : "Failed to generate app");
    } finally {
      // 7. Reset the loading state regardless of success or failure
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setAppUrl(null);
    setAppHtml(null);
  };

  const handleDownloadCode = () => {
    if (!appHtml) return;
    const blob = new Blob([appHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "micro-app.html";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleOpenFullApp = () => {
    if (!appHtml) return;
    const blob = new Blob([appHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
  };

  /**
   * The Render Method:
   * Uses Tailwind CSS for styling and layout.
   * `min-h-screen`, `bg-[#050510]`, `text-[#f8f9fa]`: Dark mode theme definitions.
   */
  return (
    <div className="min-h-screen bg-[#050510] text-[#f8f9fa] font-sans selection:bg-purple-500/30 flex flex-col items-center py-12 px-4 relative overflow-hidden">

      {/* --- BACKGROUND DECORATIVE ORBS --- */}
      {/* These provide the glowing ambient colored aesthetic behind the main UI */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />

      {/* --- MAIN CONTENT CONTAINER --- */}
      <main className="max-w-4xl w-full z-10 flex flex-col items-center">

        {/* --- HEADER SECTION --- */}
        {/* Uses framer-motion to fade and slide in from the top on page load. */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-purple-500/20 to-indigo-500/20 rounded-2xl border border-white/5 shadow-[0_0_30px_rgba(168,85,247,0.15)]">
              {/* Lucide icon added next to the title */}
              <Sparkles className="w-8 h-8 text-purple-400" />
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white block to-white/60">
              Micro-App <span className="text-transparent bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text">Factory</span>
            </h1>
          </div>
          <p className="text-lg text-white/50 max-w-xl mx-auto font-light leading-relaxed">
            Describe the tool your business needs. We&apos;ll build a fully functional, mobile-ready Progressive Web App in 60 seconds.
          </p>
        </motion.div>

        {/* --- PROMPT INPUT SECTION (THE TEXT BOX) --- */}
        {/* The primary card interface where users drop their text prompts */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="w-full max-w-2xl bg-white/[0.02] border border-white/10 p-2 rounded-3xl shadow-2xl backdrop-blur-xl relative group"
        >
          {/* A gradient hover effect spanning behind the input box */}
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-indigo-500/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

          <div className="relative bg-[#0A0A18] rounded-[20px] p-6 lg:p-8 border border-white/[0.05]">
            <textarea
              className="w-full h-32 bg-transparent text-lg md:text-xl text-white placeholder-white/20 border-none outline-none resize-none"
              placeholder="e.g. I need a daily flour calculator for my bakery based on cake templates..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              // Allow users to submit by pressing ENTER instead of clicking the button
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault(); // Stop a new line from forming
                  handleGenerate();
                }
              }}
            />

            <div className="flex justify-between items-end mt-4">
              {/* Character counter (just a UI touch, no firm limit implemented) */}
              <div className="text-xs text-white/30 font-medium tracking-wider uppercase">
                {prompt.length} characters
              </div>

              {/* --- GENERATE BUTTON --- */}
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="group relative px-6 py-3 bg-white text-black font-semibold rounded-xl flex items-center gap-2 overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed transition-transform hover:scale-[1.02] active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-indigo-400/20 opacity-0 group-hover:opacity-100 transition-opacity" />

                {/* Conditionally render a spinner if generating, or the static Sparkles icon if idling */}
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 fill-black/10" />
                    Build App
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>

        {/* --- ERROR DISPLAY SECTION --- */}
        {/* AnimatePresence handles the fade in/out animation when an error is thrown */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mt-6 px-6 py-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl flex items-center gap-3 backdrop-blur-md"
            >
              <span className="block w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- LIVE PREVIEW & RESULTS SECTION --- */}
        <AnimatePresence>
          {/* While the AI is generating, show a stylish glowing terminal animation */}
          {isGenerating && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-12 w-full text-center space-y-6"
            >
              <div className="inline-flex relative w-24 h-24 items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-white/5 border-t-purple-500 animate-spin" />
                <div className="absolute inset-2 rounded-full border-4 border-white/5 border-b-indigo-500 animate-[spin_1.5s_linear_infinite_reverse]" />
                <Sparkles className="w-8 h-8 text-white/50 animate-pulse" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-medium text-white">Synthesizing Architecture</h3>
                <p className="text-white/40">Writing HTML, injecting CSS vectors, connecting logic streams...</p>
              </div>
            </motion.div>
          )}

          {/* When generation completes and we have the URL, display the final App viewer */}
          {appUrl && !isGenerating && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-16 w-full max-w-4xl flex flex-col gap-6"
            >

              {/* Result Header & Controls Area */}
              <div className="flex justify-between items-center px-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400/20 to-emerald-500/20 flex items-center justify-center border border-green-500/20">
                    <Smartphone className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Your PWA is Ready</h2>
                    <p className="text-sm text-white/50">Preview interacting natively, or open to install.</p>
                  </div>
                </div>

                {/* Control Buttons (Reset / Download Code / Open Full App) */}
                <div className="flex gap-3">
                  <button onClick={handleReset} className="px-4 py-2 rounded-xl border border-white/10 text-white/70 hover:bg-white/5 hover:text-white transition-colors flex items-center gap-2 text-sm font-medium cursor-pointer">
                    <RefreshCcw className="w-4 h-4" /> Reset
                  </button>

                  <button
                    onClick={handleDownloadCode}
                    className="px-4 py-2 rounded-xl border border-purple-500/30 text-purple-300 hover:bg-purple-500/10 hover:text-purple-200 transition-colors flex items-center gap-2 text-sm font-medium cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Code
                  </button>

                  <button
                    onClick={handleOpenFullApp}
                    className="px-6 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all flex items-center gap-2 text-sm font-bold cursor-pointer"
                  >
                    Open Full App <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* The Iframe Preview (Simulates a mobile phone screen) */}
              <div className="w-full relative bg-[#111118] border border-white/10 rounded-[40px] shadow-2xl overflow-hidden p-[10px] mx-auto focus-within:ring-2 ring-purple-500/30 transition-all max-w-[420px] h-[800px]">
                <div className="w-full h-full bg-black rounded-[30px] overflow-hidden relative">
                  <iframe
                    srcDoc={appHtml || ""}
                    className="w-full h-full border-none bg-white"
                    title="App Preview"
                  />
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
