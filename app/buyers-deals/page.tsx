"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { PageHeader } from "@/components/common/page-header";
import { BuyerCard } from "@/components/buyers/buyer-card";
import { EmptyState } from "@/components/common/empty-state";
import { DealBookingModal } from "@/components/common/deal-booking-modal";
import { buyerService } from "@/lib/services/buyer-service";
import { Buyer } from "@/lib/types";
import { MOCK_BUYERS } from "@/lib/mock-data";
import { Search, Filter, ShieldCheck, Sparkles, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BuyersDealsPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState("Red Onion");
  const [searchTerm, setSearchTerm] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [sortBy, setSortBy] = useState<"rate" | "recommended" | "rating">("recommended");

  const [buyers, setBuyers] = useState<Buyer[]>(MOCK_BUYERS as Buyer[]);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedBuyerDeal, setSelectedBuyerDeal] = useState<{
    marketName: string;
    buyerName?: string;
    crop?: string;
    quantityKg?: number;
    pricePerKg?: number;
    estimatedNet?: number;
  } | null>(null);

  useEffect(() => {
    async function loadBuyers() {
      const data = await buyerService.getBuyers({ crop: selectedCrop, verifiedOnly, search: searchTerm });
      const sortedData = [...data].sort((a, b) => {
        if (sortBy === "rate") return b.offeredPricePerKg - a.offeredPricePerKg;
        if (sortBy === "rating") return b.rating - a.rating;
        return (b.isRecommended ? 1 : 0) - (a.isRecommended ? 1 : 0);
      });
      setBuyers(sortedData);
    }
    loadBuyers();
  }, [selectedCrop, verifiedOnly, searchTerm, sortBy]);

  const resetFilters = () => {
    setSearchTerm("");
    setVerifiedOnly(false);
    setSortBy("recommended");
  };

  const recommendedBuyers = buyers.filter((b) => b.isRecommended);
  const otherBuyers = buyers.filter((b) => !b.isRecommended);

  const handleContactBuyer = (buyer: Buyer) => {
    setSelectedBuyerDeal({
      marketName: buyer.location,
      buyerName: `${buyer.name} (${buyer.company})`,
      crop: buyer.crop,
      quantityKg: buyer.requiredQuantityKg,
      pricePerKg: buyer.offeredPricePerKg,
      estimatedNet: Math.round(buyer.offeredPricePerKg * buyer.requiredQuantityKg - 950),
    });
    setBookingModalOpen(true);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar className="hidden lg:flex" />
      <MobileNav isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex flex-col flex-1 h-full min-w-0 overflow-hidden">
        <Header onMobileMenuOpen={() => setMobileMenuOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-6">
          {/* PAGE HEADER */}
          <PageHeader
            title="Buyers & Deals Marketplace"
            subtitle="Find verified institutional buyers, FPO aggregators, and corporate procurement bids looking for your produce."
            badgeText="Verified Mandi Bids"
            icon={<Building2 className="w-4 h-4 text-emerald-400" />}
          />

          {/* FILTER & SORT BAR */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search buyer name, company, or market location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "rate" | "recommended" | "rating")}
                className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-slate-100 cursor-pointer"
              >
                <option value="recommended">Sort: AI Recommended First</option>
                <option value="rate">Sort: Highest Offer Rate (₹/kg)</option>
                <option value="rating">Sort: Highest Buyer Rating</option>
              </select>
            </div>

            <div className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Verified Only
              </span>
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="accent-emerald-600 w-4 h-4 rounded cursor-pointer"
              />
            </div>
          </div>

          {/* EMPTY STATE OR BUYER CARDS */}
          {buyers.length === 0 ? (
            <EmptyState onResetFilters={resetFilters} />
          ) : (
            <>
              {recommendedBuyers.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500 fill-current" />
                      <span>Recommended Buyer Matches for Your Lot</span>
                    </h2>
                    <span className="text-xs text-emerald-700 dark:text-emerald-400 font-bold">
                      Matches 500 kg Red Onion Spec
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {recommendedBuyers.map((b) => (
                      <BuyerCard key={b.id} buyer={b} onContact={handleContactBuyer} />
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3 pt-2">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  All Active Buyer Tenders ({otherBuyers.length})
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {otherBuyers.map((b) => (
                    <BuyerCard key={b.id} buyer={b} onContact={handleContactBuyer} />
                  ))}
                </div>
              </div>
            </>
          )}

          <DealBookingModal
            isOpen={bookingModalOpen}
            onClose={() => setBookingModalOpen(false)}
            dealData={selectedBuyerDeal || undefined}
          />
        </main>
      </div>
    </div>
  );
}
