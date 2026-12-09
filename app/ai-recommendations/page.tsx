"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { PageHeader } from "@/components/common/page-header";
import { RecommendationBreakdown } from "@/components/recommendations/recommendation-breakdown";
import { RecommendationExplanation } from "@/components/recommendations/recommendation-explanation";
import { PriceTrend } from "@/components/dashboard/price-trend";
import { DealBookingModal } from "@/components/common/deal-booking-modal";
import { recommendationService } from "@/lib/services/recommendation-service";
import { mandiService } from "@/lib/services/mandi-service";
import { SellRecommendation, HistoricalPrice } from "@/lib/types";
import { MOCK_AI_RECOMMENDATION, MOCK_PRICE_TRENDS, MOCK_CURRENT_PRODUCE } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  Award,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  ChevronRight,
  AlertCircle,
  Loader2,
  Lock,
  Clock,
  ShieldAlert,
  Archive,
} from "lucide-react";
import Link from "next/link";

export default function AIRecommendationsPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [crop, setCrop] = useState("Red Onion");
  const [quantityKg, setQuantityKg] = useState<number>(500);
  const [qualityGrade, setQualityGrade] = useState("Grade A");
  const [location, setLocation] = useState("Nashik, Maharashtra");

  const [rec, setRec] = useState<SellRecommendation>(MOCK_AI_RECOMMENDATION as SellRecommendation);
  const [historyData, setHistoryData] = useState<HistoricalPrice[]>([]);

  useEffect(() => {
    async function loadData() {
      const recData = await recommendationService.getRecommendation({ crop, quantityKg, qualityGrade, location });
      const trendData = await mandiService.getHistoricalPrices(crop);
      setRec(recData);
      setHistoryData(trendData);
    }
    loadData();
  }, [crop, quantityKg, qualityGrade, location]);

  const produce = MOCK_CURRENT_PRODUCE;

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const recData = await recommendationService.getRecommendation({ crop, quantityKg, qualityGrade, location });
    setRec(recData);
    setIsAnalyzing(false);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar className="hidden lg:flex" />
      <MobileNav isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex flex-col flex-1 h-full min-w-0 overflow-hidden">
        <Header onMobileMenuOpen={() => setMobileMenuOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-6">
          <PageHeader
            title="AI Market Recommendation"
            subtitle="Find the market where you can get the best estimated net realization by comparing gross mandi rates, freight costs, and buyer liquidity."
            badgeText="Core AI Decision Intelligence"
          />

          <Card className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between">
                <span>Farmer Lot Parameters</span>
                <span className="text-xs font-normal text-slate-500">Live Input Options</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-400 block font-medium">Crop Commodity</span>
                  <select
                    value={crop}
                    onChange={(e) => setCrop(e.target.value)}
                    className="w-full font-bold text-slate-900 dark:text-slate-100 bg-transparent border-none p-0 text-xs focus:ring-0 cursor-pointer"
                  >
                    <option value="Red Onion">Red Onion (प्याज)</option>
                    <option value="Tomato">Tomato (टमाटर)</option>
                    <option value="Potato">Potato (आलू)</option>
                    <option value="Soybean">Soybean (सोयाबीन)</option>
                  </select>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-400 block font-medium">Lot Quantity</span>
                  <input
                    type="number"
                    value={quantityKg}
                    onChange={(e) => setQuantityKg(Number(e.target.value))}
                    className="w-full font-bold text-slate-900 dark:text-slate-100 bg-transparent border-none p-0 text-xs focus:ring-0"
                  />
                  <span className="text-[10px] text-slate-500">({(quantityKg / 100).toFixed(1)} Quintals)</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-400 block font-medium">Quality Grade</span>
                  <select
                    value={qualityGrade}
                    onChange={(e) => setQualityGrade(e.target.value)}
                    className="w-full font-bold text-emerald-700 dark:text-emerald-400 bg-transparent border-none p-0 text-xs focus:ring-0 cursor-pointer"
                  >
                    <option value="Grade A">Grade A (Cured & Sorted)</option>
                    <option value="Grade B">Grade B (Standard Spec)</option>
                  </select>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-400 block font-medium">Origin Location</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{location}</span>
                </div>
              </div>

              <Button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="w-full bg-teal-900 hover:bg-teal-950 text-white font-bold text-xs h-11 rounded-xl shadow-xs gap-2"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-300" />
                    <span>Re-calculating Net Realizations across APMC Mandis...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>Find Best Market</span>
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-b from-white via-emerald-50/40 to-teal-50/40 dark:from-slate-900 dark:via-emerald-950/20 dark:to-slate-900 border-2 border-emerald-500 shadow-xl rounded-2xl overflow-hidden relative">
            <div className="bg-gradient-to-r from-teal-900 via-emerald-800 to-teal-900 text-white px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🥇</span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-300">
                      Best Selling Option
                    </span>
                    <span className="bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-300" />
                      <span>{rec.timingAdvice}</span>
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold tracking-tight">
                    {rec.recommendedMarket.name}
                  </h2>
                </div>
              </div>

              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-950 text-emerald-200 border border-emerald-700 w-fit">
                Recommendation Strength: <strong>{rec.recommendationStrength}</strong>
              </span>
            </div>

            <CardContent className="p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-emerald-700 to-teal-900 text-white shadow-md">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                    Calculated Net Realization
                  </span>
                  <div className="text-4xl sm:text-5xl font-black text-amber-300 leading-none">
                    ₹{rec.estimatedNetRealization.toLocaleString("en-IN")}
                  </div>
                  <p className="text-xs text-emerald-100 font-medium pt-1">
                    Net: <strong>₹{rec.netRealizationPerKg.toFixed(2)}/kg</strong> (After freight & toll deductions)
                  </p>
                </div>

                <div className="flex flex-col sm:items-end gap-2">
                  <Button
                    onClick={() => setBookingModalOpen(true)}
                    className="bg-amber-400 hover:bg-amber-500 text-amber-950 font-black text-xs h-11 px-6 rounded-xl shadow-md gap-2"
                  >
                    <Lock className="w-4 h-4" />
                    <span>Lock Deal Now (₹{rec.estimatedNetRealization.toLocaleString("en-IN")} Net)</span>
                  </Button>

                  <Link href="/market-prices">
                    <Button variant="outline" className="border-emerald-400 text-emerald-100 hover:bg-emerald-800/50 font-bold text-xs h-9 px-4 rounded-xl gap-1">
                      <span>Compare Markets</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>

              <RecommendationBreakdown recommendation={rec} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <Archive className="w-4 h-4 text-emerald-600" />
                      Storage & Perishability Info
                    </span>
                    <span className="font-extrabold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px]">
                      Storage Life: {produce.perishability.storageLifeDays} Days
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                    {produce.perishability.advice}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs shadow-2xs">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100">
                    <ShieldAlert className="w-4 h-4 text-amber-600" />
                    <span>Market Risk Indicators</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                      <span className="text-slate-400 block text-[10px]">Freight Volatility:</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400">{rec.riskIndicators.freightVolatility} Risk</span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                      <span className="text-slate-400 block text-[10px]">Spot Arrival Flux:</span>
                      <span className="font-bold text-amber-700 dark:text-amber-400">{rec.riskIndicators.spotArrivalFlux} Flux</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span>Why this recommendation?</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {rec.reasons.map((reason: string, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xs text-xs"
                    >
                      <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                        ✓
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                        {reason}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  Alternative Mandi Markets
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {rec.alternativeMarkets.map((alt: { name: string; distanceKm: number; estimatedNet: number }) => (
                    <div
                      key={alt.name}
                      className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
                    >
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{alt.name}</h4>
                        <span className="text-slate-500">{alt.distanceKm} km away</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] text-slate-400 block font-medium">Est. Net Realization</span>
                        <span className="text-base font-bold text-slate-700 dark:text-slate-300">
                          ₹{alt.estimatedNet.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <RecommendationExplanation explanation={rec.explanation} />

              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="leading-snug">
                  <strong>Important Notice:</strong> Values represent <em>Estimated Net Realization</em> calculated from live mandi benchmarks and freight quotes. Income is estimated, not a guaranteed return.
                </p>
              </div>
            </CardContent>
          </Card>

          <PriceTrend data={historyData} cropName={crop} />

          <DealBookingModal
            isOpen={bookingModalOpen}
            onClose={() => setBookingModalOpen(false)}
            dealData={{
              marketName: rec.recommendedMarket.name,
              estimatedNet: rec.estimatedNetRealization,
              pricePerKg: rec.recommendedMarket.pricePerKg,
              crop,
              quantityKg,
            }}
          />
        </main>
      </div>
    </div>
  );
}
