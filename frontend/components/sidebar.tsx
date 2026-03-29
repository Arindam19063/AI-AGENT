"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Youtube, Video, FileText, Settings, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export function Sidebar() {
  const pathname = usePathname();

  const routes = [
    { label: "Dashboard", icon: Home, href: "/" },
    { label: "YouTube Link", icon: Youtube, href: "/youtube" },
    { label: "Video Upload", icon: Video, href: "/video-file" },
    { label: "Document PDF", icon: FileText, href: "/document" },
  ];

  return (
    <div className="w-64 h-full bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 hidden md:flex flex-col flex-shrink-0 z-50 animate-in slide-in-from-left">
      <div className="h-20 flex items-center px-6 border-b border-zinc-200 dark:border-zinc-800 mb-4 shrink-0">
        <Link href="/" className="flex items-center gap-2 group w-full">
          <motion.div 
            animate={{ rotate: 180 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-xl group-hover:bg-purple-200 dark:group-hover:bg-purple-800/40 transition-colors"
          >
            <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          </motion.div>
          <span className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-indigo-600 truncate">Summizer AI</span>
        </Link>
      </div>

      <div className="flex-1 px-4 space-y-2 overflow-y-auto">
        <div className="px-3 text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-2 mt-4">Tools</div>
        {routes.map((route) => {
          const isActive = pathname === route.href;
          return (
            <Link 
              key={route.href} 
              href={route.href}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-all ${
                isActive 
                  ? "bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300 shadow-sm" 
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
              }`}
            >
              <route.icon className={`w-5 h-5 shrink-0 ${isActive ? "text-purple-600 dark:text-purple-400" : "text-zinc-400 dark:text-zinc-500"}`} />
              <span className="truncate">{route.label}</span>
            </Link>
          );
        })}
      </div>

      <div className="p-4 mt-auto border-t border-zinc-200 dark:border-zinc-800 shrink-0">
        <div className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl text-zinc-400 dark:text-zinc-600 cursor-not-allowed">
           <Settings className="w-5 h-5 opacity-50 shrink-0" />
           <span className="truncate">Settings (Soon)</span>
        </div>
      </div>
    </div>
  );
}
