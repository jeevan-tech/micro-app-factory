"use client";

import { useState } from "react";
import { Sparkles, Loader2, Smartphone, ExternalLink, RefreshCcw, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [appUrl, setAppUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setAppUrl(null);
    setError(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate app");
      }

      setAppUrl(data.url);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050510] text-[#f8f9fa] font-sans selection:bg-purple-500/30 flex flex-col items-center py-12 px-4 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />

      <main className="max-w-4xl w-full z-10 flex flex-col items-center">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-purple-500/20 to-indigo-500/20 rounded-2xl border border-white/5 shadow-[0_0_30px_rgba(168,85,247,0.15)]">
              <Sparkles className="w-8 h-8 text-purple-400" />
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white block to-white/60">
              Micro-App <span className="text-transparent bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text">Factory</span>
            </h1>
          </div>
          <p className="text-lg text-white/50 max-w-xl mx-auto font-light leading-relaxed">
            Describe the tool your business needs. We'll build a fully functional, mobile-ready Progressive Web App in 60 seconds.
          </p>
        </motion.div>

        {/* Input Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="w-full max-w-2xl bg-white/[0.02] border border-white/10 p-2 rounded-3xl shadow-2xl backdrop-blur-xl relative group"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-indigo-500/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

          <div className="relative bg-[#0A0A18] rounded-[20px] p-6 lg:p-8 border border-white/[0.05]">
            <textarea
              className="w-full h-32 bg-transparent text-lg md:text-xl text-white placeholder-white/20 border-none outline-none resize-none"
              placeholder="e.g. I need a daily flour calculator for my bakery based on cake templates..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleGenerate();
                }
              }}
            />

            <div className="flex justify-between items-end mt-4">
              <div className="text-xs text-white/30 font-medium tracking-wider uppercase">
                {prompt.length} characters
              </div>

              <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="group relative px-6 py-3 bg-white text-black font-semibold rounded-xl flex items-center gap-2 overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed transition-transform hover:scale-[1.02] active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-indigo-400/20 opacity-0 group-hover:opacity-100 transition-opacity" />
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

        {/* Error State */}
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

        {/* Action/Preview Section */}
        <AnimatePresence>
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

          {appUrl && !isGenerating && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-16 w-full max-w-4xl flex flex-col gap-6"
            >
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

                <div className="flex gap-3">
                  <button onClick={() => setAppUrl(null)} className="px-4 py-2 rounded-xl border border-white/10 text-white/70 hover:bg-white/5 hover:text-white transition-colors flex items-center gap-2 text-sm font-medium">
                    <RefreshCcw className="w-4 h-4" /> Reset
                  </button>
                  <a
                    href={appUrl}
                    download="micro-app.html"
                    className="px-4 py-2 rounded-xl border border-purple-500/30 text-purple-300 hover:bg-purple-500/10 hover:text-purple-200 transition-colors flex items-center gap-2 text-sm font-medium"
                  >
                    <Download className="w-4 h-4" /> Code
                  </a>
                  <a
                    href={appUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all flex items-center gap-2 text-sm font-bold"
                  >
                    Open Full App <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* Iframe Preview wrapper simulating a mobile layout constraint */}
              <div className="w-full relative bg-[#111118] border border-white/10 rounded-[40px] shadow-2xl overflow-hidden p-[10px] mx-auto focus-within:ring-2 ring-purple-500/30 transition-all max-w-[420px] h-[800px]">
                <div className="w-full h-full bg-black rounded-[30px] overflow-hidden relative">
                  <iframe
                    src={appUrl}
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
