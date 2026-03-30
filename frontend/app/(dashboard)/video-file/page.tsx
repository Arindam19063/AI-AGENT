"use client";

import { useState } from "react";
import { Loader2, Video, Clock, Zap, UploadCloud, AlertCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { LanguageSelector } from "@/components/language-selector";

export default function VideoFilePage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ detailed_summary: string; highlights: { timestamp: string; point: string }[] } | null>(null);
  const [aiModel, setAiModel] = useState("gemini");
  const [language, setLanguage] = useState("English");

  const handleSummarize = async () => {
    if (!file) {
      setError("Please select a video file to upload.");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setError("File size exceeds the 25MB limit. Please provide a shorter video.");
      return;
    }
    
    setError("");
    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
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
        <div className="inline-flex items-center justify-center p-3 bg-indigo-100 dark:bg-indigo-500/10 rounded-2xl mb-2">
          <Video className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-blue-600 dark:from-indigo-400 dark:to-blue-500">
          Video File Analyzer
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 text-lg max-w-2xl">
          Upload any MP4, MKV, or Audio file directly from your computer to generate a deep summary using OpenAI Whisper models.
        </p>
      </div>

      <div className="bg-white/80 dark:bg-zinc-900/50 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 rounded-3xl shadow-xl">
        <LanguageSelector language={language} setLanguage={setLanguage} />

        <div className="flex gap-4 mb-6 relative z-10 font-sans">
          <label className={`flex-1 flex cursor-pointer rounded-2xl border-2 p-4 transition-all ${aiModel === 'gemini' ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-zinc-200 dark:border-zinc-800 hover:border-indigo-300 dark:hover:border-indigo-700/50'}`}>
            <input type="radio" value="gemini" checked={aiModel === 'gemini'} onChange={() => setAiModel("gemini")} className="hidden" />
            <div className="flex flex-col">
              <span className="font-bold flex items-center gap-2 text-zinc-900 dark:text-zinc-100">✨ Gemini 1.5</span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Advanced visual intelligence</span>
            </div>
          </label>
          <label className={`flex-1 flex cursor-pointer rounded-2xl border-2 p-4 transition-all ${aiModel === 'groq' ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-zinc-200 dark:border-zinc-800 hover:border-indigo-300 dark:hover:border-indigo-700/50'}`}>
            <input type="radio" value="groq" checked={aiModel === 'groq'} onChange={() => setAiModel("groq")} className="hidden" />
            <div className="flex flex-col">
              <span className="font-bold flex items-center gap-2 text-zinc-900 dark:text-zinc-100">⚡ Groq Llama</span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Low latency processing</span>
            </div>
          </label>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 items-stretch">
          
          <div 
            className={`flex-1 bg-zinc-50 dark:bg-zinc-950/80 border-2 border-dashed ${file ? 'border-indigo-500/50 bg-indigo-50/50 dark:bg-indigo-900/10' : 'border-zinc-200 dark:border-zinc-800'} hover:border-indigo-400 dark:hover:border-indigo-500/50 rounded-2xl p-4 transition duration-200 group relative flex flex-col items-center justify-center cursor-pointer min-h-[80px]`}
          >
            <input 
              type="file" 
              accept="video/*,audio/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
            {file ? (
              <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400 z-10 pointer-events-none w-full px-2 overflow-hidden justify-center">
                <Video className="w-6 h-6 shrink-0" />
                <span className="font-medium truncate">{file.name}</span>
                <span className="text-xs opacity-70 shrink-0">({(file.size / (1024 * 1024)).toFixed(2)} MB)</span>
              </div>
            ) : (
              <div className="flex items-center gap-3 text-zinc-500 dark:text-zinc-400 z-10 pointer-events-none">
                <UploadCloud className="w-5 h-5 group-hover:scale-110 transition-transform text-zinc-400 dark:text-zinc-500" />
                <span className="font-medium text-sm sm:text-base group-hover:text-zinc-700 dark:group-hover:text-zinc-300 transition-colors">Drag and drop or click to browse</span>
              </div>
            )}
          </div>
          
          <button
            onClick={handleSummarize}
            disabled={loading}
            className={`bg-gradient-to-br from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold rounded-2xl transition-all shadow-lg hover:shadow-indigo-500/25 disabled:opacity-50 active:scale-[0.98] flex items-center justify-center gap-2 px-10 py-4 shrink-0 sm:w-44`}
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing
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
              <Video className="w-6 h-6 text-indigo-500" /> Executive Analysis
            </h2>
            <div className="prose prose-indigo dark:prose-invert max-w-none bg-white dark:bg-zinc-950/50 border border-zinc-100 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm leading-relaxed text-lg">
              <ReactMarkdown>{result.detailed_summary}</ReactMarkdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
