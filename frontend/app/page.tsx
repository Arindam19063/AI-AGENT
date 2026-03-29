"use client";

import Link from "next/link";
import { Youtube, Video, FileText, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.15 } }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function Home() {
  const tools = [
    {
       title: "YouTube Link Summarizer",
       description: "Instantly generate deep summaries and highlights directly from YouTube URLs.",
       icon: Youtube,
       href: "/youtube",
       color: "bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400",
       borderColor: "group-hover:border-red-500/50"
    },
    {
       title: "Video File Upload",
       description: "Upload local MP4 and MKV files to transcribe and summarize directly.",
       icon: Video,
       href: "/video-file",
       color: "bg-indigo-100 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
       borderColor: "group-hover:border-indigo-500/50"
    },
    {
       title: "Document PDF Analyzer",
       description: "Chat with your deeply chunked textbooks and research papers via RAG search.",
       icon: FileText,
       href: "/document",
       color: "bg-purple-100 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400",
       borderColor: "group-hover:border-purple-500/50"
    }
  ];

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      
      {/* Hero Welcome Segment */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="space-y-6 pt-4 pb-8"
      >
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Welcome to <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-purple-400 dark:to-indigo-500">Summizer AI</span>
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 text-lg md:text-xl max-w-3xl leading-relaxed">
          Your overarching dashboard for all intelligent AI capabilities. Pick a tool from your toolkit below to rapidly analyze and summarize data.
        </p>
      </motion.div>

      {/* Grid Menu */}
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {tools.map((tool, idx) => (
          <motion.div key={idx} variants={item}>
            <Link 
              href={tool.href}
              className={`block group bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 transition-all duration-300 hover:shadow-xl dark:hover:bg-zinc-900/80 ${tool.borderColor} h-full`}
            >
              <div className={`inline-flex items-center justify-center p-3 rounded-2xl mb-6 transition-transform group-hover:scale-110 ${tool.color}`}>
                <tool.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-3">{tool.title}</h3>
              <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed mb-6 h-12">
                {tool.description}
              </p>
              <div className="flex items-center text-sm font-semibold text-zinc-700 dark:text-zinc-300 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors mt-auto">
                Launch tool <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>



    </div>
  );
}
