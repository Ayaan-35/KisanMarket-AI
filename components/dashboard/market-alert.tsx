import React from "react";
import { MarketAlert } from "@/lib/mock-data";
import { TrendingUp, AlertTriangle, Info, BellRing, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface MarketAlertProps {
  alert: MarketAlert;
  onDismiss?: () => void;
}

export function MarketAlertCard({ alert }: MarketAlertProps) {
  return (
    <div className="bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-teal-500/10 border-l-4 border-emerald-600 dark:border-emerald-500 rounded-xl p-4 shadow-xs relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-emerald-600 text-white shrink-0 shadow-2xs">
          <TrendingUp className="w-5 h-5" />
        </div>
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              Kisan Market Insight
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">
              {alert.timestamp}
            </span>
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {alert.title}
          </h3>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
            {alert.message}
          </p>
        </div>
      </div>

      <button
        onClick={() => window.alert("Alert Details: Mumbai Vashi APMC onion arrivals down by 15%, causing a price bump. Recommended selling window: Next 24-48 hours.")}
        className="shrink-0 text-xs font-extrabold text-emerald-800 dark:text-emerald-300 hover:text-emerald-950 flex items-center gap-1 bg-white/80 dark:bg-slate-800/80 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 shadow-2xs"
      >
        <span>View Market Insight</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
