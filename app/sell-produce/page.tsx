"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { PageHeader } from "@/components/common/page-header";
import { ProduceStepForm } from "@/components/selling/produce-step-form";
import { SellingSuccessModal } from "@/components/selling/selling-success-modal";
import { sellService } from "@/lib/services/sell-service";
import { HeartHandshake, Layers, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function SellProducePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [requestData, setRequestData] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const handleComplete = async (data: any) => {
    setIsSaving(true);
    setSaveError("");
    try {
      const crop = data.crop || "Red Onion";
      const quantity_kg = Number(data.quantityKg || 500);
      const expected_price = Number(data.minPricePerKg || 27);
      const mandi_location = data.preferredMarket || "Mumbai Vashi APMC";
      const selling_date = data.sellingDate || "2026-09-10";

      const res = await sellService.createListing({
        crop,
        quantity_kg,
        expected_price,
        mandi_location,
        selling_date,
      });

      setRequestData(data);
      setSuccessModalOpen(true);
    } catch (err: any) {
      setSaveError(err.message || "Failed to save sell request in database.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar className="hidden lg:flex" />
      <MobileNav isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex flex-col flex-1 h-full min-w-0 overflow-hidden">
        <Header onMobileMenuOpen={() => setMobileMenuOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-6">
          <PageHeader
            title="Sell Your Produce"
            subtitle="Tell us what you want to sell and we'll help you find the right buyer with transparent pricing and aggregated transport options."
            badgeText="Direct Mandi & Aggregator Marketplace"
            icon={<HeartHandshake className="w-4 h-4 text-emerald-400" />}
          />

          {saveError && (
            <div className="p-3 bg-red-950/80 border border-red-800 rounded-xl text-red-300 text-xs">
              {saveError}
            </div>
          )}

          <Card className="bg-gradient-to-r from-emerald-900 to-teal-950 text-white rounded-2xl p-5 border border-emerald-800 shadow-md">
            <CardContent className="p-0 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-emerald-300" />
                  <h3 className="text-base font-extrabold">Transparent Realization Math Rule</h3>
                </div>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-emerald-500/30 text-emerald-200">
                  No Hidden Mandi Cess
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs pt-1">
                <div className="p-2.5 rounded-xl bg-teal-950/80 border border-teal-800">
                  <span className="text-teal-300 block text-[10px]">Gross Terminal Value:</span>
                  <span className="font-bold text-white text-sm">₹13,500</span>
                </div>
                <div className="p-2.5 rounded-xl bg-teal-950/80 border border-teal-800">
                  <span className="text-teal-300 block text-[10px]">APMC Mandi Commission:</span>
                  <span className="font-bold text-emerald-400 text-sm">₹0 (Waived)</span>
                </div>
                <div className="p-2.5 rounded-xl bg-teal-950/80 border border-teal-800">
                  <span className="text-teal-300 block text-[10px]">Freight (Aggregated):</span>
                  <span className="font-bold text-red-300 text-sm">-₹950</span>
                </div>
                <div className="p-2.5 rounded-xl bg-teal-950/80 border border-teal-800">
                  <span className="text-teal-300 block text-[10px]">Loading & Sorting:</span>
                  <span className="font-bold text-red-300 text-sm">-₹250</span>
                </div>
                <div className="col-span-2 sm:col-span-1 p-2.5 rounded-xl bg-emerald-600 text-white border border-emerald-400 shadow-sm">
                  <span className="text-emerald-100 block text-[10px]">Estimated Net Payout:</span>
                  <span className="font-extrabold text-white text-base">₹12,300</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <ProduceStepForm onComplete={handleComplete} />

          <SellingSuccessModal
            isOpen={successModalOpen}
            onClose={() => setSuccessModalOpen(false)}
            requestData={requestData}
          />
        </main>
      </div>
    </div>
  );
}
