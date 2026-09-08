"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { PageHeader } from "@/components/common/page-header";
import { MarketCard } from "@/components/market/market-card";
import { MarketRanking } from "@/components/market/market-ranking";
import { PriceTrend } from "@/components/dashboard/price-trend";
import { EmptyState } from "@/components/common/empty-state";
import { mandiService } from "@/lib/services/mandi-service";
import { Mandi, HistoricalPrice } from "@/lib/types";
import { MOCK_CURRENT_PRODUCE, MOCK_MARKETS } from "@/lib/mock-data";
import { Search, MapPin, Filter, Sparkles, Info, ArrowRight, TrendingUp, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function MarketPricesPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState("Red Onion");
  const [selectedLocation, setSelectedLocation] = useState("Nashik, Maharashtra");
  const [searchTerm, setSearchTerm] = useState("");
  const [maxDistance, setMaxDistance] = useState<number>(300);

  const [markets, setMarkets] = useState<Mandi[]>(MOCK_MARKETS as any);
  const [historyData, setHistoryData] = useState<HistoricalPrice[]>([]);

  useEffect(() => {
    async function loadData() {
      const marketsData = await mandiService.getMarkets({ crop: selectedCrop, maxDistance, search: searchTerm });
      const trendData = await mandiService.getHistoricalPrices(selectedCrop);
      setMarkets(marketsData);
      setHistoryData(trendData);
    }
    loadData();
  }, [selectedCrop, maxDistance, searchTerm]);

  const cropsList = [
    { name: "Red Onion", emoji: "🧅", rate: "₹27.00/kg" },
    { name: "Tomato (Hybrid)", emoji: "🍅", rate: "₹18.50/kg" },
    { name: "Potato (Jyoti)", emoji: "🥔", rate: "₹22.00/kg" },
    { name: "Soybean (JS 335)", emoji: "🌱", rate: "₹46.00/kg" },
    { name: "Wheat (Lokwan)", emoji: "🌾", rate: "₹31.00/kg" },
  ];

  const bestMandi = markets.find((m) => m.isRecommended) || markets[0] || (MOCK_MARKETS[0] as any);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar className="hidden lg:flex" />
      <MobileNav isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex flex-col flex-1 h-full min-w-0 overflow-hidden">
        <Header onMobileMenuOpen={() => setMobileMenuOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-6">
          {/* PAGE HEADER */}
          <PageHeader
            title="Live APMC Market Prices"
            subtitle="Compare today's mandi rates, transport costs, and net realizations across regional agriculture hubs."
            badgeText="Live Mandi Benchmark"
            icon={<TrendingUp className="w-4 h-4 text-emerald-400" />}
            actionButton={
              <Link href="/ai-recommendations">
                <Button className="bg-emerald-500 hover:bg-emerald-600 text-teal-950 font-bold text-xs h-11 px-5 rounded-xl shadow-xs gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Get AI Recommendation</span>
                </Button>
              </Link>
            }
          />

          {/* CROP QUICK SELECTOR BAR */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Select Crop Commodity:
              </label>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3 text-emerald-600" />
                Updated: Today 08:30 AM IST
              </span>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {cropsList.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setSelectedCrop(c.name)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 border ${
                    selectedCrop === c.name
                      ? "bg-emerald-600 text-white border-emerald-500 shadow-xs"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-emerald-400"
                  }`}
                >
                  <span>{c.emoji}</span>
                  <span>{c.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded ${selectedCrop === c.name ? "bg-emerald-800 text-emerald-100" : "bg-slate-100 dark:bg-slate-800 text-slate-500"}`}>
                    {c.rate}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* SEARCH & FILTER BAR */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search APMC mandi name or city..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-slate-100"
                placeholder="Farmer location..."
              />
            </div>

            <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs">
              <Filter className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="font-semibold text-slate-600 dark:text-slate-300 shrink-0">Radius:</span>
              <input
                type="range"
                min="20"
                max="400"
                step="20"
                value={maxDistance}
                onChange={(e) => setMaxDistance(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <span className="font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                {maxDistance} km
              </span>
            </div>
          </div>

          {/* BENCHMARK CROP CARD */}
          <Card className="bg-gradient-to-r from-teal-900 to-emerald-950 text-white rounded-2xl p-5 border border-teal-800 shadow-md">
            <CardContent className="p-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{MOCK_CURRENT_PRODUCE.emoji}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                      Selected Commodity Benchmark
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/30 text-emerald-200">
                      {MOCK_CURRENT_PRODUCE.qualityGrade}
                    </span>
                  </div>
                  <h2 className="text-xl font-black">{selectedCrop}</h2>
                  <p className="text-xs text-teal-200">
                    Lot Size: <strong>{MOCK_CURRENT_PRODUCE.quantityKg} kg</strong> (5 Quintals)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-6 text-right">
                <div>
                  <span className="text-[11px] font-semibold text-teal-200 block">Yesterday Rate:</span>
                  <span className="text-sm font-bold text-teal-300 line-through">₹25.50/kg</span>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-emerald-300 block">Today Rate (Mumbai Vashi):</span>
                  <p className="text-3xl font-black text-amber-300">
                    ₹27.00 <span className="text-xs font-normal text-teal-200">/kg (+₹1.50 ▲ 5.8%)</span>
                  </p>
                </div>

                <Link href="/ai-recommendations">
                  <Button className="bg-emerald-500 hover:bg-emerald-600 text-teal-950 font-bold text-xs h-10 px-4 rounded-xl gap-1 shadow-xs">
                    <span>AI Analysis</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* BEST MANDI CALLOUT */}
          {bestMandi && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-800 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white/20 text-amber-300 shrink-0">
                  <Sparkles className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-200">
                    Best Mandi Option Today
                  </span>
                  <h3 className="text-base font-extrabold">{bestMandi.name} ({bestMandi.distanceKm} km)</h3>
                  <p className="text-xs text-emerald-100">
                    Top Net Realization: <strong>₹{bestMandi.estimatedNetRealization?.toLocaleString("en-IN")}</strong> (+₹750 net vs local after freight)
                  </p>
                </div>
              </div>

              <Link href="/ai-recommendations">
                <Button size="sm" className="bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-xs h-9 px-4 rounded-xl gap-1">
                  <span>View Full AI Breakdown</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          )}

          {/* RANKING SUMMARY */}
          <div className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
              Regional Mandi Highlights & Rankings
            </h2>
            <MarketRanking markets={markets} />
          </div>

          {/* MARKETS GRID OR EMPTY STATE */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                APMC Mandi Price Comparison ({markets.length} Mandis Found)
              </h2>
              <span className="text-xs text-slate-500 font-medium">Sorted by Net Realization</span>
            </div>

            {markets.length === 0 ? (
              <EmptyState
                title="No Mandis Within Selected Distance"
                description={`No APMC mandis found within ${maxDistance} km. Try expanding the distance radius slider.`}
                onResetFilters={() => setMaxDistance(400)}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {markets.map((m) => (
                  <MarketCard key={m.id} market={m} />
                ))}
              </div>
            )}
          </div>

          {/* 7-DAY PRICE TREND CHART */}
          <PriceTrend data={historyData} cropName={selectedCrop} />

          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-snug">
              <strong>Notice:</strong> Mandi prices and freight estimates displayed are based on live APMC mandi indices and sample transport quotes for demonstration. Prices fluctuate based on daily arrival volumes.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
