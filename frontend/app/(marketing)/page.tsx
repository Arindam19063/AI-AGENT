"use client";

import Link from "next/link";
import { Youtube, Video, FileText, ArrowRight, Zap, Shield, Sparkles, Layout } from "lucide-react";
import { motion } from "framer-motion";
import { ThemeToggle } from "@/components/theme-toggle";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-black text-zinc-900 dark:text-white font-sans selection:bg-purple-500/30 overflow-x-hidden relative">
      
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/10 dark:bg-purple-600/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 dark:bg-indigo-600/20 rounded-full blur-[120px] animate-pulse delay-700" />
      </div>

      <nav className="fixed top-0 w-full z-50 border-b border-zinc-200/50 dark:border-zinc-800/50 bg-white/70 dark:bg-black/70 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-2xl tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-indigo-600">
            <Sparkles className="w-6 h-6 text-purple-600" /> Summizer AI
          </div>
          <div className="flex items-center gap-6">
            <ThemeToggle />
            <Link 
              href="/login" 
              className="hidden sm:block text-sm font-semibold hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
            >
              Sign In
            </Link>
            <Link 
              href="/dashboard"
              className="bg-black dark:bg-white text-white dark:text-black px-6 py-2.5 rounded-full text-sm font-bold shadow-lg hover:shadow-purple-500/25 active:scale-95 transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <main className="relative z-10 pt-32 pb-20">
        
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 text-center space-y-8 mb-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/20 text-purple-600 dark:text-purple-400 text-xs font-bold uppercase tracking-widest"
          >
            <Zap className="w-3.5 h-3.5" /> Next-Gen Video Intelligence
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-8xl font-black tracking-tight leading-[0.9] md:leading-[0.85]"
          >
            AI That <span className="text-zinc-400 dark:text-zinc-600">Understands</span> <br />
            Everything You <span className="bg-clip-text text-transparent bg-gradient-to-br from-purple-500 via-indigo-500 to-blue-500">Watch.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-zinc-600 dark:text-zinc-400 text-lg md:text-2xl max-w-2xl mx-auto leading-relaxed"
          >
            Transform long-form videos and complex documents into actionable insights in seconds. Your ultimate research assistant has arrived.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link 
              href="/dashboard"
              className="bg-black dark:bg-white text-white dark:text-black px-10 py-5 rounded-3xl text-lg font-black shadow-2xl hover:shadow-purple-500/40 active:scale-95 transition-all flex items-center gap-3"
            >
              Start Researching <ArrowRight className="w-5 h-5" />
            </Link>
            <Link 
              href="#features"
              className="text-zinc-600 dark:text-zinc-400 font-bold hover:text-black dark:hover:text-white px-10 py-5 border border-zinc-200 dark:border-zinc-800 rounded-3xl transition-all"
            >
              View Features
            </Link>
          </motion.div>
        </section>

        {/* Feature Grid */}
        <section id="features" className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 py-20 border-t border-zinc-100 dark:border-zinc-900">
           <div className="group p-8 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-[40px] space-y-6 hover:border-red-500/50 transition-all">
             <div className="w-14 h-14 bg-red-100 dark:bg-red-500/10 rounded-2xl flex items-center justify-center text-red-600 dark:text-red-400 group-hover:scale-110 transition-transform">
               <Youtube className="w-7 h-7" />
             </div>
             <h3 className="text-2xl font-black tracking-tight">YouTube Intel</h3>
             <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium">Extract key points, timestamps, and deep executive summaries from any YouTube link in seconds.</p>
           </div>

           <div className="group p-8 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-[40px] space-y-6 hover:border-indigo-500/50 transition-all">
             <div className="w-14 h-14 bg-indigo-100 dark:bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
               <Video className="w-7 h-7" />
             </div>
             <h3 className="text-2xl font-black tracking-tight">Native Video</h3>
             <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium">Upload your MP4 or MKV files. Our built-in Whisper engine transcribes and summarizes perfectly.</p>
           </div>

           <div className="group p-8 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-[40px] space-y-6 hover:border-purple-500/50 transition-all">
             <div className="w-14 h-14 bg-purple-100 dark:bg-purple-500/10 rounded-2xl flex items-center justify-center text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform">
               <FileText className="w-7 h-7" />
             </div>
             <h3 className="text-2xl font-black tracking-tight">PDF RAG Search</h3>
             <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium">Chat with your documents using advanced vector search. Get grounded answers with source citations.</p>
           </div>
        </section>

        {/* Brand Trust */}
        <section className="text-center py-20 px-6">
           <h4 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-400 dark:text-zinc-600 mb-10">Powering Research for the next generation</h4>
           <div className="flex flex-wrap justify-center gap-12 opacity-50 grayscale contrast-125">
             <Shield className="w-10 h-10" />
             <Layout className="w-10 h-10" />
             <Sparkles className="w-10 h-10" />
             <Zap className="w-10 h-10" />
           </div>
        </section>

      </main>

      <footer className="max-w-7xl mx-auto px-6 py-20 border-t border-zinc-100 dark:border-zinc-900 flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="font-black text-xl tracking-tighter">Summizer AI</div>
        <div className="flex gap-8 text-sm font-bold text-zinc-500 dark:text-zinc-400">
           <Link href="/privacy" className="hover:text-black dark:hover:text-white">Privacy</Link>
           <Link href="/terms" className="hover:text-black dark:hover:text-white">Terms</Link>
           <Link href="/contact" className="hover:text-black dark:hover:text-white">Contact</Link>
        </div>
        <div className="text-zinc-400 dark:text-zinc-600 text-xs font-medium">© 2026 Summizer AI. All rights reserved.</div>
      </footer>
    </div>
  );
}
