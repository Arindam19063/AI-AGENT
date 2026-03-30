import { Globe } from "lucide-react";

interface LanguageSelectorProps {
  language: string;
  setLanguage: (val: string) => void;
}

export function LanguageSelector({ language, setLanguage }: LanguageSelectorProps) {
  const languages = ["English", "Hindi", "Bengali", "Spanish", "French", "Mandarin"];

  return (
    <div className="flex flex-col gap-2 relative z-10 w-full mb-6 font-sans">
      <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
        <Globe className="w-4 h-4 text-zinc-500" /> Translation Language
      </label>
      <div className="relative group">
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="w-full appearance-none bg-zinc-50 dark:bg-zinc-950/80 border-2 border-zinc-200 dark:border-zinc-800 rounded-xl pl-4 pr-10 py-3.5 text-zinc-900 dark:text-zinc-100 font-medium focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors cursor-pointer shadow-sm hover:shadow-md"
        >
          {languages.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  );
}
