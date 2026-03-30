"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { Sidebar } from "./sidebar";
import { GlobalSearch } from "./global-search";
import { ThemeToggle } from "./theme-toggle";
import { useAuth } from "./auth-provider";
import Link from "next/link";
import { motion } from "framer-motion";
import { PanelLeft } from "lucide-react";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout, loading } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

  // If we are on login route, don't show dashboard chrome
  if (pathname === '/login') return <div className="h-screen w-full relative">{children}</div>;

  return (
    <div className="flex h-screen w-full bg-zinc-50 dark:bg-black overflow-hidden relative font-sans">
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      <div className="flex-1 flex flex-col h-full overflow-hidden relative w-full">
        {/* Top Navbar */}
        <header className="h-20 shrink-0 sticky top-0 z-40 w-full px-4 md:px-8 flex items-center justify-between bg-white/70 dark:bg-zinc-950/70 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 shadow-sm gap-4">
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-purple-600 dark:hover:text-purple-400 transition-all shadow-sm active:scale-95"
              title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              <PanelLeft className="w-5 h-5" />
            </button>
            <div className="hidden md:flex flex-1 max-w-lg min-w-[300px]">
              <GlobalSearch />
            </div>
          </div>

          {/* Mobile minimal header fallback */}
          <div className="md:hidden flex-1 font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-indigo-600">
            Summizer AI
          </div>

          <div className="flex items-center gap-3 md:gap-4 ml-auto">
            <ThemeToggle />
            {!loading && (
              user ? (
                <div className="flex items-center gap-3 md:gap-4">
                  <span className="hidden sm:block text-zinc-700 dark:text-zinc-300 text-sm font-medium bg-white/50 dark:bg-zinc-900/50 px-4 py-2 rounded-full border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    Hi, <span className="text-purple-600 dark:text-purple-400 font-bold">{user.name}</span>
                  </span>
                  <motion.button 
                    whileTap={{ scale: 0.95 }}
                    onClick={logout}
                    className="text-sm text-zinc-600 dark:text-zinc-200 hover:text-red-500 dark:hover:text-red-400 font-medium px-5 py-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 hover:bg-red-50 dark:hover:bg-red-900/20 backdrop-blur-md transition-all shadow-sm"
                  >
                    Logout
                  </motion.button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link 
                    href="/login" 
                    className="text-zinc-600 dark:text-zinc-200 hover:text-black dark:hover:text-white font-medium px-4 py-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-all text-sm shadow-sm"
                  >
                    Log In
                  </Link>
                  <Link 
                    href="/login?mode=signup" 
                    className="text-white font-medium px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 transition-all text-sm shadow-md"
                  >
                    Sign Up
                  </Link>
                </div>
              )
            )}
          </div>
        </header>
        
        {/* Main Scrolling Content Area */}
        <main className="flex-1 overflow-y-auto w-full relative scroll-smooth">
          <div className="max-w-6xl mx-auto p-4 md:p-8 lg:p-10 w-full min-h-full flex flex-col pt-6 md:pt-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
