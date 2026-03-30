"use client";

import { useState } from "react";
import { Loader2, Youtube, Clock, Zap, Link as LinkIcon, AlertCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { LanguageSelector } from "@/components/language-selector";

export default function YouTubeSummarizerPage() {
  const [cid, setCid] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ detailed_summary: string; highlights: { timestamp: string; point: string }[] } | null>(null);
  const [aiModel, setAiModel] = useState("gemini");
  const [language, setLanguage] = useState("English");

  const handleSummarize = async () => {
    if (!cid.trim()) {
      setError("Please enter a valid IPFS CID or YouTube link.");
      return;
    }
    
    setError("");
    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("cid", cid);
      formData.append("ai_model", aiModel);
      formData.append("language", language);

      const response = await fetch("http://localhost:8000/summarize", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        let msg = "Processing failed.";
        try {
          const resJson = await response.json();
          if (resJson.detail) {
            msg = typeof resJson.detail === 'string' 
              ? resJson.detail 
              : Array.isArray(resJson.detail) ? resJson.detail[0].msg || JSON.stringify(resJson.detail) 
              : JSON.stringify(resJson.detail);
          }
        } catch {}
        throw new Error(msg);
      }

      const data = await response.json();
      setResult({
        detailed_summary: data.detailed_summary || data.summary || "No summary provided.",
        highlights: data.highlights || (Array.isArray(data.summary) ? data.summary : [])
      });
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-4">
        <div className="inline-flex items-center justify-center p-3 bg-red-100 dark:bg-red-500/10 rounded-2xl mb-2">
          <Youtube className="w-6 h-6 text-red-600 dark:text-red-400" />
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-orange-600 dark:from-red-400 dark:to-orange-500">
          YouTube Summarizer
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 text-lg max-w-2xl">
          Instantly generate a deep executive summary and key highlights from any YouTube video or decentralized IPFS hash.
        </p>
      </div>

      <div className="bg-white/80 dark:bg-zinc-900/50 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 rounded-3xl shadow-xl">
        <LanguageSelector language={language} setLanguage={setLanguage} />
        
        <div className="flex gap-4 mb-6 relative z-10 font-sans">
          <label className={`flex-1 flex cursor-pointer rounded-2xl border-2 p-4 transition-all ${aiModel === 'gemini' ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-zinc-200 dark:border-zinc-800 hover:border-red-300 dark:hover:border-red-700/50'}`}>
            <input type="radio" value="gemini" checked={aiModel === 'gemini'} onChange={() => setAiModel("gemini")} className="hidden" />
            <div className="flex flex-col">
              <span className="font-bold flex items-center gap-2 text-zinc-900 dark:text-zinc-100">✨ Gemini 1.5</span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Deep contextual analysis</span>
            </div>
          </label>
          <label className={`flex-1 flex cursor-pointer rounded-2xl border-2 p-4 transition-all ${aiModel === 'groq' ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-zinc-200 dark:border-zinc-800 hover:border-red-300 dark:hover:border-red-700/50'}`}>
            <input type="radio" value="groq" checked={aiModel === 'groq'} onChange={() => setAiModel("groq")} className="hidden" />
            <div className="flex flex-col">
              <span className="font-bold flex items-center gap-2 text-zinc-900 dark:text-zinc-100">⚡ Groq Llama</span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">High speed structured output</span>
            </div>
          </label>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 items-stretch">
          <div className="flex-1 relative">
            <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              placeholder="Paste YouTube link here..."
              value={cid}
              onChange={(e) => setCid(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 rounded-2xl pl-12 pr-6 py-4 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 transition duration-200"
            />
          </div>
          
          <button
            onClick={handleSummarize}
            disabled={loading}
            className={`bg-gradient-to-br from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-semibold rounded-2xl transition-all shadow-lg hover:shadow-red-500/25 disabled:opacity-50 active:scale-[0.98] flex items-center justify-center gap-2 px-10 py-4 shrink-0`}
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing
              </>
            ) : (
              "Summarize"
            )}
          </button>
        </div>
        
        {error && (
          <div className="mt-6 flex items-center gap-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 p-4 rounded-xl text-sm font-medium animate-in fade-in">
            <AlertCircle className="w-5 h-5 shrink-0" />
            {error}
          </div>
        )}
      </div>

      {result && (
        <div className="bg-white/60 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/50 rounded-3xl p-6 sm:p-10 animate-in fade-in slide-in-from-bottom-4 shadow-xl space-y-8">
          <div>
            <h2 className="text-2xl font-bold mb-4 text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Youtube className="w-6 h-6 text-red-500" /> Executive Analysis
            </h2>
            <div className="prose prose-red dark:prose-invert max-w-none bg-white dark:bg-zinc-950/50 border border-zinc-100 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm leading-relaxed text-lg">
              <ReactMarkdown>{result.detailed_summary}</ReactMarkdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
