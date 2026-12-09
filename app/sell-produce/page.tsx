"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { PageHeader } from "@/components/common/page-header";
import { ProduceStepForm, ProduceFormOutput } from "@/components/selling/produce-step-form";
import { sellService } from "@/lib/services/sell-service";
import { useAuth } from "@/lib/auth-context";
import { MarketplaceProduct } from "@/lib/types/marketplace";
import { HeartHandshake, CheckCircle2, ArrowRight, AlertCircle } from "lucide-react";

export default function SellProducePage() {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [createdProduct, setCreatedProduct] = useState<MarketplaceProduct | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const handleComplete = async (data: ProduceFormOutput) => {
    setIsSaving(true);
    setSaveError("");
    setCreatedProduct(null);
    try {
      const res = await sellService.createListing({
        crop: data.crop,
        variety: data.variety,
        category: data.category,
        quantity_kg: data.quantityKg,
        unit: data.unit,
        expected_price: data.minPricePerKg,
        quality_grade: data.qualityGrade,
        freshness: data.freshness,
        harvest_date: data.harvestDate,
        mandi_location: data.preferredMarket,
        selling_date: data.sellingDate,
        state: data.state,
        district: data.district,
        city_village: data.cityVillage,
      });

      if (res.product) {
        setCreatedProduct(res.product);
      }
    } catch (err: unknown) {
      setSaveError(
        err instanceof Error ? err.message : "Failed to save produce listing. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F7F5EE]">
      <Sidebar className="hidden lg:flex" />
      <MobileNav isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex flex-col flex-1 h-full min-w-0 overflow-hidden">
        <Header onMobileMenuOpen={() => setMobileMenuOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-6">
          <PageHeader
            title="Sell Your Produce"
            subtitle="List your harvested lot directly in the KisanMarket Marketplace so verified buyers across districts can send inquiries."
            badgeText="Direct Farm Listing"
            icon={<HeartHandshake className="w-4 h-4 text-[#FACC15]" />}
          />

          {saveError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-[#B91C1C] text-sm flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          {createdProduct && (
            <div className="p-5 bg-white border-2 border-[#2E7D32] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#2E7D32] shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-heading font-bold text-base text-[#14452F]">
                    Listing Published to Marketplace
                  </h2>
                  <p className="text-sm text-[#4A564D]">
                    {createdProduct.name} ({createdProduct.quantity_available} {createdProduct.unit} at ₹
                    {createdProduct.price_per_unit}/{createdProduct.unit}) is now live in{" "}
                    {createdProduct.district}, {createdProduct.state}.
                  </p>
                </div>
              </div>
              <Link
                href={`/marketplace/${createdProduct.id}`}
                className="km-btn-press inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#14452F] text-white font-semibold text-sm shrink-0"
              >
                <span>View Live Listing</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          <ProduceStepForm
            defaultState={user?.state || "Maharashtra"}
            defaultDistrict={user?.district || "Nashik"}
            defaultVillage={user?.village || ""}
            isSubmitting={isSaving}
            onComplete={handleComplete}
          />
        </main>
      </div>
    </div>
  );
}
