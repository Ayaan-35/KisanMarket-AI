import React from "react";
import { Sparkles } from "lucide-react";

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
  badgeText = "KisanMarket AI",
  icon,
  actionButton,
}: PageHeaderProps) {
  return (
    <div className="bg-[#14452F] p-6 md:p-7 rounded-2xl text-white border border-[#215B3F] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0E3423] text-[#FDE68A] text-xs font-semibold border border-[#215B3F]">
          {icon || <Sparkles className="w-3.5 h-3.5 text-[#FACC15]" />}
          <span>{badgeText}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-heading text-white">
          {title}
        </h1>
        <p className="text-sm text-[#CDE0D2] font-normal max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      </div>

      {actionButton && <div className="shrink-0">{actionButton}</div>}
    </div>
  );
}
