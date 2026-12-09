"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { WelcomeCard } from "@/components/dashboard/welcome-card";
import { ProduceCard } from "@/components/dashboard/produce-card";
import { MarketSnapshot } from "@/components/dashboard/market-snapshot";
import { RecommendationCard } from "@/components/dashboard/recommendation-card";
import { PriceTrend } from "@/components/dashboard/price-trend";
import { BuyerMatches } from "@/components/dashboard/buyer-matches";
import { MarketAlertCard } from "@/components/dashboard/market-alert";
import { mandiService } from "@/lib/services/mandi-service";
import { buyerService } from "@/lib/services/buyer-service";
import { sellService, SellListing } from "@/lib/services/sell-service";
import { useAuth } from "@/lib/auth-context";
import { Mandi, Buyer, HistoricalPrice } from "@/lib/types";
import {
  MOCK_CURRENT_PRODUCE,
  MOCK_MARKETS,
  MOCK_AI_RECOMMENDATION,
  MOCK_PRICE_TRENDS,
  MOCK_BUYERS,
  MOCK_MARKET_ALERT,
} from "@/lib/mock-data";

export default function FarmerDashboard() {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState("Red Onion");

  const [markets, setMarkets] = useState<Mandi[]>(MOCK_MARKETS as Mandi[]);
  const [buyers, setBuyers] = useState<Buyer[]>(MOCK_BUYERS as Buyer[]);
  const [historyData, setHistoryData] = useState<HistoricalPrice[]>(MOCK_PRICE_TRENDS);
  const [userListings, setUserListings] = useState<SellListing[]>([]);

  const farmerData = {
    id: `FARMER-${user?.user_id || "GUEST"}`,
    name: user?.full_name || "Farmer",
    location: user?.village ? `${user.village}, ${user.district || "Nashik"}` : user?.district || "Nashik",
    village: user?.village || "",
    district: user?.district || "Nashik",
    state: user?.state || "Maharashtra",
    hubRegion: `${user?.district || "Nashik"} APMC Hub`,
    fpoName: "Sahyadri Farmers Producer Co.",
    avatarUrl: "",
    language: (user?.preferred_language as "EN" | "HI" | "MR") || "HI",
    phone: user?.mobile || "",
    preferredCrops: user?.crops ? user.crops.split(",").map((c) => c.trim()) : ["Red Onion", "Tomato"],
    preferredMarkets: ["Mumbai Vashi APMC", "Nashik APMC"],
    farmSizeAcres: parseInt(user?.farm_size || "5", 10) || 5,
    soilType: "Black Alluvial",
    irrigationSource: "Drip Irrigation",
  };

  useEffect(() => {
    async function loadDashboardData() {
      const cropQuery = selectedCrop.toLowerCase().includes("onion") ? "Onion" : "Tomato";
      const districtQuery = user?.district || "Nashik";

      const marketsData = await mandiService.getMarkets({ crop: cropQuery });
      const buyersData = await buyerService.getBuyers({ crop: cropQuery });
      const trendData = await mandiService.getHistoricalPrices(cropQuery);

      try {
        const listingsRes = await sellService.getListings();
        if (listingsRes && listingsRes.listings) {
          setUserListings(listingsRes.listings);
        }
      } catch {
        // Fallback
      }

      setMarkets(marketsData);
      setBuyers(buyersData);
      setHistoryData(trendData);
    }
    loadDashboardData();
  }, [selectedCrop, user?.district]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar className="hidden lg:flex" currentRoute="/" />

      <MobileNav
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        currentRoute="/"
      />

      <div className="flex flex-col flex-1 h-full min-w-0 overflow-hidden">
        <Header onMobileMenuOpen={() => setMobileMenuOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-6">
          <WelcomeCard
            farmer={farmerData}
            produce={MOCK_CURRENT_PRODUCE}
            selectedCommodity={selectedCrop}
            onSelectCommodity={(crop) => setSelectedCrop(crop)}
          />

          <MarketAlertCard alert={MOCK_MARKET_ALERT} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Active Crop Lots
                </h2>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  {userListings.length > 0 ? `${userListings.length} Saved Lots` : "1 Lot Active"}
                </span>
              </div>

              {userListings.length > 0 ? (
                <div className="space-y-3">
                  {userListings.slice(0, 2).map((item) => (
                    <div key={item.id} className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">{item.crop}</span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">{item.status}</span>
                      </div>
                      <p className="text-xs text-slate-500">Quantity: <span className="font-semibold text-slate-700 dark:text-slate-300">{item.quantity_kg} kg</span></p>
                      <p className="text-xs text-slate-500">Target Price: <span className="font-semibold text-emerald-600">₹{item.expected_price}/kg</span></p>
                      <p className="text-xs text-slate-400">{item.mandi_location} • Date: {item.selling_date}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <ProduceCard produce={MOCK_CURRENT_PRODUCE} />
              )}
            </div>

            <div className="lg:col-span-8">
              <RecommendationCard
                recommendation={MOCK_AI_RECOMMENDATION}
                onViewAnalysis={() => alert("Full AI Profitability & Distance Analysis Modal")}
                onCompareMarkets={() => alert("Side-by-side APMC Mandi Comparison Tool")}
              />
            </div>
          </div>

          <MarketSnapshot markets={markets} />

          <PriceTrend data={historyData} cropName={selectedCrop} />

          <BuyerMatches buyers={buyers} />

          <footer className="pt-6 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 space-y-1">
            <p className="font-semibold text-slate-700 dark:text-slate-300">
              KisanMarket AI Platform • Sell Smarter. Earn Better.
            </p>
            <p className="text-[11px] text-slate-400">
              Designed for Smart Agriculture & Institutional Mandi Liquidity. Data updated live from APMC Indices.
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}
