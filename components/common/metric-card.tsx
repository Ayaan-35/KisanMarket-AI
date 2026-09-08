import React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

interface MetricCardProps {
  label: string;
  value: string;
  subText?: string;
  icon?: React.ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  highlight?: boolean;
  className?: string;
}

export function MetricCard({
  label,
  value,
  subText,
  icon,
  trend,
  highlight,
  className,
}: MetricCardProps) {
  return (
    <Card
      className={cn(
        "transition-all duration-200 border shadow-sm",
        highlight
          ? "bg-gradient-to-br from-teal-900 to-emerald-900 text-white border-teal-700 shadow-md"
          : "bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800",
        className
      )}
    >
      <CardContent className="p-4 flex items-start justify-between">
        <div className="space-y-1">
          <p
            className={cn(
              "text-xs font-semibold uppercase tracking-wider",
              highlight ? "text-teal-200" : "text-slate-500 dark:text-slate-400"
            )}
          >
            {label}
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl font-bold tracking-tight">{value}</h3>
            {trend && (
              <span
                className={cn(
                  "text-xs font-bold px-1.5 py-0.5 rounded",
                  trend.isPositive
                    ? highlight
                      ? "bg-emerald-500/30 text-emerald-200"
                      : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                    : highlight
                    ? "bg-red-500/30 text-red-200"
                    : "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"
                )}
              >
                {trend.value}
              </span>
            )}
          </div>
          {subText && (
            <p
              className={cn(
                "text-xs",
                highlight ? "text-teal-100/80" : "text-slate-500 dark:text-slate-400"
              )}
            >
              {subText}
            </p>
          )}
        </div>

        {icon && (
          <div
            className={cn(
              "p-2.5 rounded-xl shrink-0",
              highlight
                ? "bg-teal-800/60 text-emerald-300"
                : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
            )}
          >
            {icon}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
