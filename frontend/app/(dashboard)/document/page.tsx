"use client";

import { useState } from "react";
import { Loader2, FileVideo, Server, Zap, UploadCloud, AlertCircle, Send } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { LanguageSelector } from "@/components/language-selector";

export default function DocumentAnalyzerPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ detailed_summary: string; highlights: { timestamp: string; point: string }[]; doc_id?: string; filename?: string; total_pages?: number } | null>(null);
  const [aiModel, setAiModel] = useState("gemini");
  const [language, setLanguage] = useState("English");

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResult, setSearchResult] = useState<{ answer: string; citations: number[] } | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please select a PDF file to analyze.");
      return;
    }
    
    setError("");
    setLoading(true);
    setResult(null);
    setSearchResult(null);
    setSearchQuery("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("ai_model", aiModel);
      formData.append("language", language);

      const response = await fetch("http://localhost:8000/analyze-document", {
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
        highlights: data.highlights || (Array.isArray(data.summary) ? data.summary : []),
        doc_id: data.doc_id,
        filename: data.filename,
        total_pages: data.total_pages
      });
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!result?.doc_id || !searchQuery.trim()) return;
    setSearchLoading(true);
    setError("");
    try {
      const res = await fetch("http://localhost:8000/search-document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery, doc_id: result.doc_id, ai_model: aiModel, language: language })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Search failed");
      setSearchResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSearchLoading(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-4">
        <div className="inline-flex items-center justify-center p-3 bg-purple-100 dark:bg-purple-500/10 rounded-2xl mb-2">
          <FileVideo className="w-6 h-6 text-purple-600 dark:text-purple-400" />
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-purple-400 dark:to-indigo-500">
          Document PDF Analyzer
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 text-lg max-w-2xl">
          Upload any text-heavy PDF. We chunk and embed the content into a local vector database allowing you to chat with the document instantly.
        </p>
      </div>

      <div className="bg-white/80 dark:bg-zinc-900/50 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 rounded-3xl shadow-xl">
        <LanguageSelector language={language} setLanguage={setLanguage} />
        
        <div className="flex gap-4 mb-6 relative z-10 font-sans">
          <label className={`flex-1 flex cursor-pointer rounded-2xl border-2 p-4 transition-all ${aiModel === 'gemini' ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' : 'border-zinc-200 dark:border-zinc-800 hover:border-purple-300 dark:hover:border-purple-700/50'}`}>
            <input type="radio" value="gemini" checked={aiModel === 'gemini'} onChange={() => setAiModel("gemini")} className="hidden" />
            <div className="flex flex-col">
              <span className="font-bold flex items-center gap-2 text-zinc-900 dark:text-zinc-100">✨ Gemini 1.5</span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Deep, intelligent, NotebookLM grounded</span>
            </div>
          </label>
          <label className={`flex-1 flex cursor-pointer rounded-2xl border-2 p-4 transition-all ${aiModel === 'groq' ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' : 'border-zinc-200 dark:border-zinc-800 hover:border-purple-300 dark:hover:border-purple-700/50'}`}>
            <input type="radio" value="groq" checked={aiModel === 'groq'} onChange={() => setAiModel("groq")} className="hidden" />
            <div className="flex flex-col">
              <span className="font-bold flex items-center gap-2 text-zinc-900 dark:text-zinc-100">⚡ Groq Llama</span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Blazing fast instant response</span>
            </div>
          </label>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 items-stretch">
          
          <div 
            className={`flex-1 bg-zinc-50 dark:bg-zinc-950/80 border-2 border-dashed ${file ? 'border-purple-500/50 bg-purple-50/50 dark:bg-purple-900/10' : 'border-zinc-200 dark:border-zinc-800'} hover:border-purple-400 dark:hover:border-purple-500/50 rounded-2xl p-4 transition duration-200 group relative flex flex-col items-center justify-center cursor-pointer min-h-[80px]`}
          >
            <input 
              type="file" 
              accept=".pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
            {file ? (
              <div className="flex items-center gap-3 text-purple-600 dark:text-purple-400 z-10 pointer-events-none w-full px-2 overflow-hidden justify-center">
                <FileVideo className="w-6 h-6 shrink-0" />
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
            onClick={handleAnalyze}
            disabled={loading}
            className={`bg-gradient-to-br from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-2xl transition-all shadow-lg hover:shadow-purple-500/25 disabled:opacity-50 active:scale-[0.98] flex items-center justify-center gap-2 px-10 py-4 shrink-0 sm:w-44`}
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing
              </>
            ) : (
              "Analyze"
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
        <div className="bg-white/60 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/50 rounded-3xl p-6 sm:p-10 animate-in fade-in slide-in-from-bottom-4 shadow-xl space-y-10">
          <div>
            <h2 className="text-2xl font-bold mb-4 text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <FileVideo className="w-6 h-6 text-purple-500" /> Executive Summary
            </h2>
            {result.total_pages && (
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4 bg-zinc-100 dark:bg-zinc-800 inline-block px-3 py-1 rounded-full">{result.filename} - {result.total_pages} Pages Indexed</p>
            )}
            <div className="prose prose-purple dark:prose-invert max-w-none bg-white dark:bg-zinc-950/50 border border-zinc-100 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm leading-relaxed text-lg">
              <ReactMarkdown>{result.detailed_summary}</ReactMarkdown>
            </div>
          </div>

          <div className="bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6">
            <h3 className="text-xl font-bold mb-6 text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Server className="w-5 h-5 text-blue-500" /> Conversational AI Search
            </h3>
            
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                type="text"
                placeholder="Ask any question about this document..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl px-5 py-3 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                type="submit"
                disabled={searchLoading}
                className="bg-purple-600 hover:bg-purple-500 text-white px-6 rounded-xl font-medium flex items-center gap-2 transition-all disabled:opacity-50"
              >
                {searchLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />} Ask
              </button>
            </form>

            {searchResult && (
              <div className="mt-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm animate-in fade-in">
                <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed text-lg mb-4">{searchResult.answer}</p>
                
                {searchResult.citations && searchResult.citations.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Citations:</span>
                    {searchResult.citations.map((page, idx) => (
                       <div key={idx} className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50 px-3 py-1 text-xs rounded-full font-bold flex items-center">
                         Pg: {page}
                       </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
