import React from "react";
import { Sparkles } from "lucide-react";

interface SuggestionChipsProps {
  onSelectPrompt: (promptText: string) => void;
}

export function SuggestionChips({ onSelectPrompt }: SuggestionChipsProps) {
  const suggestions = [
    { text: "आज प्याज़ का भाव क्या है?", lang: "HI" },
    { text: "कहाँ बेचने पर ज्यादा मिलेगा?", lang: "HI" },
    { text: "मेरे पास 500 किलो है", lang: "HI" },
    { text: "सबसे अच्छा खरीदार कौन है?", lang: "HI" },
    { text: "What is today's onion market rate in Mumbai?", lang: "EN" },
  ];

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
        <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        <span>Suggested Farmer Prompts:</span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {suggestions.map((s, idx) => (
          <button
            key={idx}
            onClick={() => onSelectPrompt(s.text)}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 transition-all shrink-0 shadow-2xs"
          >
            {s.text}
          </button>
        ))}
      </div>
    </div>
  );
}
