import React from "react";
import { Loader2, Sparkles } from "lucide-react";

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = "Kisan AI is analyzing live mandi rates & freight quotes..." }: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 md:p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3 animate-pulse">
      <div className="w-12 h-12 rounded-full bg-teal-900 text-emerald-300 flex items-center justify-center shadow-md">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Kisan Intelligence Engine</span>
        </div>
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 max-w-sm">
          {message}
        </p>
      </div>
    </div>
  );
}
