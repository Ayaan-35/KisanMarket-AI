import React from "react";
import { Produce } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/common/status-badge";
import { Package, Scale, Calendar, CheckCircle2, Info } from "lucide-react";

interface ProduceCardProps {
  produce: Produce;
}

export function ProduceCard({ produce }: ProduceCardProps) {
  return (
    <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden">
      <CardHeader className="bg-slate-50/80 dark:bg-slate-800/50 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{produce.emoji}</span>
            <div>
              <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                {produce.crop}
              </CardTitle>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {produce.variety}
              </p>
            </div>
          </div>
          <StatusBadge type="grade" value={produce.qualityGrade} />
        </div>
      </CardHeader>

      <CardContent className="p-4 space-y-4">
        {/* Quantity & Value Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
              <Scale className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              <span>Available Lot Quantity</span>
            </div>
            <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {produce.quantityKg} kg
            </p>
            <p className="text-[11px] text-slate-500 font-semibold">
              ({produce.quantityQuintals} Quintals)
            </p>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900">
            <div className="flex items-center gap-1.5 text-xs text-emerald-800 dark:text-emerald-300 mb-1">
              <Package className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Est. Gross Value</span>
            </div>
            <p className="text-lg font-bold text-emerald-900 dark:text-emerald-200">
              ₹{produce.estimatedGrossValue.toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
              @ ₹{produce.estimatedGrossValue / produce.quantityKg}/kg peak rate
            </p>
          </div>
        </div>

        {/* Readiness Status */}
        <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Readiness Status:
            </span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400">
              {produce.readinessStatus}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Harvest Date:
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {produce.harvestDate}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
