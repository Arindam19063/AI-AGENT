"use client";

import Link from "next/link";
import { Youtube, Video, FileText, ArrowRight, Activity, Clock, Database, Star } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/components/auth-provider";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function DashboardPage() {
  const { user } = useAuth();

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

  const stats = [
    { label: "Total Summaries", value: "24", icon: Activity, color: "text-blue-500" },
    { label: "Time Saved", value: "12h", icon: Clock, color: "text-green-500" },
    { label: "Storage Used", value: "450MB", icon: Database, color: "text-orange-500" },
    { label: "Efficiency", value: "98%", icon: Star, color: "text-yellow-500" },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      
      {/* Personalized Welcome */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-4">
        <div className="space-y-2">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl md:text-5xl font-black tracking-tight text-zinc-900 dark:text-white"
          >
            Welcome, <span className="text-purple-600 dark:text-purple-400">{user?.name || "Explorer"}</span>
          </motion.h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-lg font-medium">
            Ready to dive into some research today? Pick your tool.
          </p>
        </div>
        
        <div className="flex items-center gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-2 rounded-2xl shadow-sm">
           <div className="px-4 py-2 bg-purple-600 text-white rounded-xl text-sm font-bold">Pro Account</div>
           <div className="px-4 py-2 text-zinc-600 dark:text-zinc-400 text-sm font-bold">Expires in 12 days</div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="p-6 bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 rounded-3xl space-y-3"
          >
            <div className={`p-2 w-fit rounded-lg bg-zinc-100 dark:bg-zinc-800 ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div>
               <div className="text-2xl font-black text-zinc-900 dark:text-white">{stat.value}</div>
               <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest">{stat.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Toolbox Section */}
      <div className="space-y-6">
        <h2 className="text-xl font-black text-zinc-900 dark:text-white flex items-center gap-2">
           Available Toolkits
        </h2>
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
                className={`block group bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-[32px] p-8 transition-all duration-300 hover:shadow-2xl dark:hover:bg-zinc-900/80 ${tool.borderColor} h-full relative overflow-hidden`}
              >
                <div className={`inline-flex items-center justify-center p-4 rounded-2xl mb-8 transition-transform group-hover:scale-110 group-hover:-rotate-3 ${tool.color}`}>
                  <tool.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black text-zinc-900 dark:text-zinc-100 mb-4 tracking-tight">{tool.title}</h3>
                <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed mb-10 font-medium italic">
                  "{tool.description}"
                </p>
                <div className="flex items-center text-sm font-black text-zinc-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors mt-auto uppercase tracking-tighter">
                  Launch Environment <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" />
                </div>

                {/* Decorative background element */}
                <div className={`absolute -bottom-8 -right-8 w-24 h-24 opacity-5 transition-transform group-hover:scale-150 ${tool.color} rounded-full blur-3xl`} />
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>

    </div>
  );
}
