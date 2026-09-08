import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { HelpCircle, Lightbulb, CheckCircle2 } from "lucide-react";

interface RecommendationExplanationProps {
  explanation: string;
}

export function RecommendationExplanation({ explanation }: RecommendationExplanationProps) {
  return (
    <Card className="bg-gradient-to-br from-emerald-50 via-teal-50 to-white dark:from-slate-900 dark:via-emerald-950/40 dark:to-slate-900 border border-emerald-200 dark:border-emerald-800 shadow-xs rounded-2xl">
      <CardContent className="p-5 space-y-3">
        <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-300">
          <div className="p-1.5 rounded-lg bg-emerald-600 text-white shrink-0">
            <Lightbulb className="w-5 h-5" />
          </div>
          <h3 className="text-base font-extrabold">Explain This Recommendation</h3>
        </div>

        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium bg-white/80 dark:bg-slate-800/80 p-4 rounded-xl border border-emerald-100 dark:border-emerald-900 shadow-2xs">
          &ldquo;{explanation}&rdquo;
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
          <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span><strong>Higher Rate vs Freight:</strong> The ₹0.50/kg price premium in Mumbai compensates for the additional freight distance.</span>
          </div>

          <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span><strong>Liquidity Guarantee:</strong> Vashi APMC volume buyers purchase 500+ kg lots within hours of arrival.</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
