"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Youtube, Video, FileText, Settings, Sparkles, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
}

export function Sidebar({ isCollapsed, setIsCollapsed }: SidebarProps) {
  const pathname = usePathname();

  const routes = [
    { label: "Dashboard", icon: Home, href: "/dashboard" },
    { label: "YouTube Link", icon: Youtube, href: "/youtube" },
    { label: "Video Upload", icon: Video, href: "/video-file" },
    { label: "Document PDF", icon: FileText, href: "/document" },
  ];

  return (
    <motion.div 
      initial={false}
      animate={{ width: isCollapsed ? 80 : 256 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="h-full bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 hidden md:flex flex-col flex-shrink-0 z-50 overflow-hidden relative"
    >
      <div className={`h-20 flex items-center ${isCollapsed ? 'justify-center' : 'px-6'} border-b border-zinc-200 dark:border-zinc-800 mb-4 shrink-0 relative transition-all`}>
        <Link href="/dashboard" className={`flex items-center gap-2 group ${isCollapsed ? 'w-fit' : 'w-full'}`}>
          <motion.div 
            animate={{ rotate: 180 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-xl group-hover:bg-purple-200 dark:group-hover:bg-purple-800/40 transition-colors shrink-0"
          >
            <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          </motion.div>
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.span 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-indigo-600 truncate whitespace-nowrap"
              >
                Summizer AI
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
        
        {/* Toggle Button */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`absolute -right-3 top-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full p-1.5 shadow-md hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all z-10 text-zinc-500 hover:text-purple-600 dark:text-zinc-400 dark:hover:text-purple-400`}
        >
          {isCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
      </div>

      <div className="flex-1 px-4 space-y-2 overflow-y-auto overflow-x-hidden">
        {!isCollapsed && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="px-3 text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-2 mt-4 whitespace-nowrap"
          >
            Tools
          </motion.div>
        )}
        
        {routes.map((route) => {
          const isActive = pathname === route.href;
          return (
            <Link 
              key={route.href} 
              href={route.href}
              className={`flex items-center gap-3 ${isCollapsed ? 'justify-center px-0' : 'px-3'} py-2.5 text-sm font-medium rounded-xl transition-all ${
                isActive 
                  ? "bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300 shadow-sm" 
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
              }`}
            >
              <route.icon className={`w-5 h-5 shrink-0 ${isActive ? "text-purple-600 dark:text-purple-400" : "text-zinc-400 dark:text-zinc-500"}`} />
              <AnimatePresence mode="wait">
                {!isCollapsed && (
                  <motion.span 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="truncate whitespace-nowrap"
                  >
                    {route.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </div>

      <div className={`p-4 mt-auto border-t border-zinc-200 dark:border-zinc-800 shrink-0 ${isCollapsed ? 'flex justify-center' : ''}`}>
        <div className={`flex items-center gap-3 ${isCollapsed ? 'px-0 justify-center' : 'px-3'} py-2.5 text-sm font-medium rounded-xl text-zinc-400 dark:text-zinc-600 cursor-not-allowed`}>
           <Settings className="w-5 h-5 opacity-50 shrink-0" />
           {!isCollapsed && <span className="truncate whitespace-nowrap">Settings (Soon)</span>}
        </div>
      </div>
    </motion.div>
  );
}
