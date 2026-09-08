import React from "react";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ArrowRight } from "lucide-react";

interface PageHeaderProps {
  title: string;
  subtitle: string;
  badgeText?: string;
  icon?: React.ReactNode;
  actionButton?: React.ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  badgeText = "Kisan AI Platform",
  icon,
  actionButton,
}: PageHeaderProps) {
  return (
    <div className="bg-gradient-to-r from-teal-900 via-teal-850 to-emerald-950 p-5 md:p-6 rounded-2xl text-white shadow-md border border-teal-800 space-y-2 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
          {icon || <Sparkles className="w-3.5 h-3.5 text-emerald-400" />}
          <span>{badgeText}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-heading">
          {title}
        </h1>
        <p className="text-xs sm:text-sm text-teal-100/90 font-medium max-w-2xl">
          {subtitle}
        </p>
      </div>

      {actionButton && <div className="shrink-0">{actionButton}</div>}
    </div>
  );
}
