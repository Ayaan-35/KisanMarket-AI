import React from "react";
import { TrendingUp, TrendingDown, CheckCircle2, Award, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  type: "grade" | "trend" | "verified" | "demand" | "recommendation";
  value: string;
  className?: string;
  subValue?: string;
}

export function StatusBadge({ type, value, className, subValue }: StatusBadgeProps) {
  if (type === "grade") {
    const isGradeA = value.includes("Grade A");
    const isOrganic = value.includes("Organic");

    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide transition-colors",
          isGradeA || isOrganic
            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
            : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800",
          className
        )}
      >
        <Award className="w-3.5 h-3.5" />
        {value}
      </span>
    );
  }

  if (type === "trend") {
    const isUp = value.startsWith("+") || value.toLowerCase().includes("up");
    const isDown = value.startsWith("-") || value.toLowerCase().includes("down");

    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold",
          isUp && "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
          isDown && "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
          !isUp && !isDown && "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
          className
        )}
      >
        {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : isDown ? <TrendingDown className="w-3.5 h-3.5" /> : null}
        {value}
      </span>
    );
  }

  if (type === "verified") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
          className
        )}
      >
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        {value}
      </span>
    );
  }

  if (type === "demand") {
    const isVeryHigh = value.toLowerCase().includes("very high");
    const isHigh = value.toLowerCase().includes("high") && !isVeryHigh;

    return (
      <span
        className={cn(
          "inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold",
          isVeryHigh && "bg-emerald-600 text-white dark:bg-emerald-500",
          isHigh && "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
          !isVeryHigh && !isHigh && "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
          className
        )}
      >
        {value} {subValue ? `(${subValue})` : ""}
      </span>
    );
  }

  if (type === "recommendation") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-amber-950 shadow-sm animate-pulse",
          className
        )}
      >
        <Award className="w-4 h-4 text-amber-900" />
        {value}
      </span>
    );
  }

  return null;
}
