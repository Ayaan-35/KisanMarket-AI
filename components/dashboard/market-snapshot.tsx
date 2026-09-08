import React from "react";
import { Market } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/common/status-badge";
import { MapPin, Navigation, Truck, TrendingUp, TrendingDown, Award } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MarketSnapshotProps {
  markets: Market[];
  onSelectMarket?: (market: Market) => void;
}

export function MarketSnapshot({ markets, onSelectMarket }: MarketSnapshotProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span>Market Price Snapshot</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              Live Mandi Rates
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Compare peak mandi prices, distance & estimated transport for 500 kg
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {markets.map((market) => {
          const isRecommended = market.isRecommended;

          return (
            <Card
              key={market.id}
              className={`relative transition-all duration-200 rounded-2xl overflow-hidden ${
                isRecommended
                  ? "border-2 border-emerald-500 dark:border-emerald-600 bg-white dark:bg-slate-900 shadow-md ring-2 ring-emerald-500/20"
                  : "border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300"
              }`}
            >
              {isRecommended && (
                <div className="bg-emerald-600 text-white text-[11px] font-extrabold uppercase tracking-wider py-1 px-3 text-center flex items-center justify-center gap-1.5 shadow-xs">
                  <Award className="w-3.5 h-3.5" />
                  <span>AI Recommended Option 🥇</span>
                </div>
              )}

              <CardHeader className="p-4 pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {market.name}
                    </CardTitle>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      {market.location}
                    </p>
                  </div>

                  <StatusBadge
                    type="trend"
                    value={`${market.priceChange >= 0 ? "+" : ""}₹${market.priceChange.toFixed(2)}/kg`}
                  />
                </div>
              </CardHeader>

              <CardContent className="p-4 pt-1 space-y-3">
                {/* Price Display */}
                <div className="flex items-baseline justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block">
                      Gross Mandi Price
                    </span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black text-slate-900 dark:text-slate-100">
                        ₹{market.pricePerKg.toFixed(2)}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">/kg</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-semibold text-slate-500 block">
                      Per Quintal Rate
                    </span>
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                      ₹{market.pricePerQuintal.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                {/* Distance & Transport Estimate */}
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span className="flex items-center gap-1">
                      <Navigation className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                      Distance:
                    </span>
                    <span className="font-semibold">{market.distanceKm} km</span>
                  </div>

                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span className="flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      Transport Est:
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      ₹{market.transportCostEst.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px]">
                    <span className="text-slate-500">Buyer Demand:</span>
                    <StatusBadge type="demand" value={market.demandLevel} />
                  </div>
                </div>

                {/* Action button */}
                <Button
                  variant={isRecommended ? "default" : "outline"}
                  size="sm"
                  onClick={() => onSelectMarket?.(market)}
                  className={`w-full text-xs font-bold ${
                    isRecommended
                      ? "bg-teal-900 hover:bg-teal-950 text-white"
                      : "border-slate-300 dark:border-slate-700"
                  }`}
                >
                  {isRecommended ? "Selected Best Option" : "View Market Details"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
