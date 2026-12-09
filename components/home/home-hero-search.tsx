"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HomeHeroSearchProps {
  suggestedCrops: string[];
}

export function HomeHeroSearch({ suggestedCrops }: HomeHeroSearchProps) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/marketplace?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/marketplace");
    }
  };

  return (
    <div className="space-y-3">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-white p-2 rounded-2xl border border-[#DFD9C8] shadow-sm focus-within:border-[#14452F] focus-within:ring-2 focus-within:ring-[#2E7D32]/20 transition-all"
      >
        <div className="flex items-center gap-3 flex-1 px-3 py-2">
          <Search className="w-5 h-5 text-[#4A564D] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search crops, varieties, or districts (e.g., Onion, Tomato, Nashik)..."
            aria-label="Search crops and agricultural products"
            className="w-full bg-transparent text-base text-[#1C241E] placeholder:text-[#6B766E] focus:outline-none"
          />
        </div>
        <Button
          type="submit"
          className="km-btn-press h-12 px-6 rounded-xl bg-[#14452F] hover:bg-[#0E3423] text-white font-semibold text-base gap-2 shrink-0"
        >
          <span>Search Crops</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </form>

      {suggestedCrops.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A564D]">
          <span className="font-semibold">Popular crops:</span>
          {suggestedCrops.slice(0, 6).map((crop) => (
            <button
              key={crop}
              type="button"
              onClick={() => router.push(`/marketplace?crop=${encodeURIComponent(crop)}`)}
              className="km-btn-press px-3 py-1 rounded-full bg-white border border-[#DFD9C8] text-[#14452F] font-semibold hover:bg-[#EFECE2] transition-colors"
            >
              {crop}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
