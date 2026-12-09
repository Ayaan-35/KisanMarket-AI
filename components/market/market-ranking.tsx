import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, DollarSign, MapPin, Sparkles } from "lucide-react";
import { Market } from "@/lib/mock-data";

interface MarketRankingProps {
  markets: Market[];
}

export function MarketRanking({ markets }: MarketRankingProps) {
  if (!Array.isArray(markets) || markets.length === 0) {
    return null;
  }

  // Sort rankings
  const bestPriceMarket = [...markets].sort((a, b) => b.pricePerKg - a.pricePerKg)[0];
  const bestNetMarket = [...markets].sort(
    (a, b) => (b.estimatedNetRealization || 0) - (a.estimatedNetRealization || 0)
  )[0];
  const closestMarket = [...markets].sort((a, b) => a.distanceKm - b.distanceKm)[0];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* 1. Best Net Realization */}
      <Card className="bg-gradient-to-br from-emerald-900 to-teal-950 text-white border-emerald-700 shadow-md rounded-2xl">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-[11px] font-bold text-amber-300 uppercase tracking-wider">
              <Trophy className="w-3.5 h-3.5 fill-current" />
              <span>Highest Net Realization</span>
            </div>
            <h4 className="text-base font-extrabold">{bestNetMarket.name}</h4>
            <p className="text-xl font-black text-emerald-300">
              ₹{bestNetMarket.estimatedNetRealization?.toLocaleString("en-IN")}{" "}
              <span className="text-xs font-normal text-emerald-200">estimated net</span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-800/80 text-amber-300 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 fill-current" />
          </div>
        </CardContent>
      </Card>

      {/* 2. Best Gross Price */}
      <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xs rounded-2xl">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-[11px] font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider">
              <DollarSign className="w-3.5 h-3.5" />
              <span>Highest Gross Mandi Rate</span>
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {bestPriceMarket.name}
            </h4>
            <p className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
              ₹{bestPriceMarket.pricePerKg.toFixed(2)}{" "}
              <span className="text-xs font-medium text-slate-500">/kg</span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
            <DollarSign className="w-5 h-5" />
          </div>
        </CardContent>
      </Card>

      {/* 3. Closest Market */}
      <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xs rounded-2xl">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
              <MapPin className="w-3.5 h-3.5" />
              <span>Nearest APMC Mandi</span>
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {closestMarket.name}
            </h4>
            <p className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
              {closestMarket.distanceKm} km{" "}
              <span className="text-xs font-medium text-slate-500">
                (Freight: ₹{closestMarket.transportCostEst})
              </span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
