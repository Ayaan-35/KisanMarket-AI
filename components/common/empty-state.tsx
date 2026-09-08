import React from "react";
import { SearchX, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  title?: string;
  description?: string;
  onResetFilters?: () => void;
}

export function EmptyState({
  title = "No Matches Found",
  description = "Try adjusting your search keywords, location filters, or distance radius to discover relevant APMC mandis and buyer offers.",
  onResetFilters,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 md:p-12 text-center bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl space-y-3">
      <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-inner">
        <SearchX className="w-7 h-7" />
      </div>

      <div className="space-y-1 max-w-sm">
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{title}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{description}</p>
      </div>

      {onResetFilters && (
        <Button
          onClick={onResetFilters}
          variant="outline"
          size="sm"
          className="text-xs font-bold border-slate-300 dark:border-slate-700 gap-1.5 mt-2"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset Search Filters</span>
        </Button>
      )}
    </div>
  );
}
