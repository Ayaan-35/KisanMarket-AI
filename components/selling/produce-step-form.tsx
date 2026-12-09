"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight, ArrowLeft, Sparkles, Send, ShieldCheck, Scale, MapPin } from "lucide-react";
import Link from "next/link";

interface StepFormProps {
  onComplete: (data: any) => void;
}

export function ProduceStepForm({ onComplete }: StepFormProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form State
  const [crop, setCrop] = useState("Red Onion");
  const [variety, setVariety] = useState("Nasik Red (Garwa)");
  const [quantityKg, setQuantityKg] = useState<number>(500);
  const [qualityGrade, setQualityGrade] = useState("Grade A");
  const [harvestDate, setHarvestDate] = useState("2026-09-04");

  const [preferredMarket, setPreferredMarket] = useState("Mumbai Vashi APMC");
  const [minPricePerKg, setMinPricePerKg] = useState<number>(27);
  const [sellingDate, setSellingDate] = useState("2026-09-08");
  const [pickupRequired, setPickupRequired] = useState(true);

  const estimatedValue = quantityKg * minPricePerKg;

  const nextStep = () => setStep((prev) => (prev < 3 ? (prev + 1) as 1 | 2 | 3 : prev));
  const prevStep = () => setStep((prev) => (prev > 1 ? (prev - 1) as 1 | 2 | 3 : prev));

  return (
    <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-md rounded-2xl overflow-hidden">
      {/* Stepper Progress Bar */}
      <div className="bg-slate-50 dark:bg-slate-800/80 p-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between max-w-md mx-auto relative">
          {/* Connector Line */}
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-200 dark:bg-slate-700 -translate-y-1/2 z-0" />
          <div
            className="absolute top-1/2 left-0 h-0.5 bg-emerald-600 transition-all duration-300 -translate-y-1/2 z-0"
            style={{ width: step === 1 ? "0%" : step === 2 ? "50%" : "100%" }}
          />

          {[
            { num: 1, label: "Produce Details" },
            { num: 2, label: "Preferences" },
            { num: 3, label: "Review & Confirm" },
          ].map((s) => (
            <div key={s.num} className="relative z-10 flex flex-col items-center gap-1 bg-slate-50 dark:bg-slate-800 px-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                  step >= s.num
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-slate-200 dark:bg-slate-700 text-slate-500"
                }`}
              >
                {step > s.num ? <Check className="w-4 h-4" /> : s.num}
              </div>
              <span
                className={`text-[11px] font-semibold ${
                  step >= s.num ? "text-emerald-800 dark:text-emerald-300" : "text-slate-400"
                }`}
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <CardContent className="p-5 md:p-6 space-y-6">
        {/* STEP 1: PRODUCE DETAILS */}
        {step === 1 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 border-b pb-2">
              Step 1: Select Your Crop & Quantity
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Select Crop Commodity
                </label>
                <select
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Red Onion">🧅 Red Onion (प्याज)</option>
                  <option value="Tomato (Hybrid)">🍅 Tomato (टमाटर)</option>
                  <option value="Potato (Jyoti)">🥔 Potato (आलू)</option>
                  <option value="Wheat (Lokwan)">🌾 Wheat (गेहूं)</option>
                  <option value="Rice (Basmati)">🌾 Rice (चावल)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Crop Variety
                </label>
                <input
                  type="text"
                  value={variety}
                  onChange={(e) => setVariety(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium focus:ring-2 focus:ring-emerald-500"
                  placeholder="e.g. Nasik Red / Garwa"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Total Quantity (in Kilograms)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={quantityKg}
                    onChange={(e) => setQuantityKg(Number(e.target.value))}
                    className="w-full p-2.5 pr-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold focus:ring-2 focus:ring-emerald-500 text-sm"
                  />
                  <span className="absolute right-3 top-2.5 font-bold text-slate-400">kg</span>
                </div>
                <span className="text-[11px] text-slate-500">
                  ({(quantityKg / 100).toFixed(1)} Quintals)
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Quality Grade
                </label>
                <select
                  value={qualityGrade}
                  onChange={(e) => setQualityGrade(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Grade A">Grade A (Premium / Cured)</option>
                  <option value="Grade B">Grade B (Standard Mandi Spec)</option>
                  <option value="FAQ">FAQ (Fair Average Quality)</option>
                  <option value="Organic">Organic Certified</option>
                </select>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Harvest Date
                </label>
                <input
                  type="date"
                  value={harvestDate}
                  onChange={(e) => setHarvestDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: SELLING PREFERENCES */}
        {step === 2 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 border-b pb-2">
              Step 2: Selling & Logistics Preferences
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Preferred Mandi Market
                </label>
                <select
                  value={preferredMarket}
                  onChange={(e) => setPreferredMarket(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Mumbai Vashi APMC">Mumbai Vashi APMC (165 km - Recommended)</option>
                  <option value="Nashik APMC">Nashik APMC (25 km)</option>
                  <option value="Pune APMC">Pune APMC (210 km)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Minimum Expected Price (₹/kg)
                </label>
                <input
                  type="number"
                  value={minPricePerKg}
                  onChange={(e) => setMinPricePerKg(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold focus:ring-2 focus:ring-emerald-500 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Target Dispatch Date
                </label>
                <input
                  type="date"
                  value={sellingDate}
                  onChange={(e) => setSellingDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block">
                  Require Farm Pickup Transport?
                </label>
                <div className="flex items-center gap-4 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer font-bold">
                    <input
                      type="radio"
                      checked={pickupRequired}
                      onChange={() => setPickupRequired(true)}
                      className="accent-emerald-600 w-4 h-4"
                    />
                    <span>Yes (FPO Shared Truck Pickup)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold">
                    <input
                      type="radio"
                      checked={!pickupRequired}
                      onChange={() => setPickupRequired(false)}
                      className="accent-emerald-600 w-4 h-4"
                    />
                    <span>No (Self Transport)</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: REVIEW & CONFIRM */}
        {step === 3 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 border-b pb-2">
              Step 3: Review Your Selling Request
            </h3>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Crop & Variety</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{crop} ({variety})</span>
                </div>

                <div>
                  <span className="text-slate-400 block font-medium">Quantity</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{quantityKg} kg ({qualityGrade})</span>
                </div>

                <div>
                  <span className="text-slate-400 block font-medium">Preferred Market</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">{preferredMarket}</span>
                </div>

                <div>
                  <span className="text-slate-400 block font-medium">Expected Rate</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">₹{minPricePerKg}/kg</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-medium">Estimated Gross Lot Value</span>
                  <p className="text-2xl font-black text-emerald-800 dark:text-emerald-300">
                    ₹{estimatedValue.toLocaleString("en-IN")}
                  </p>
                </div>

                <Link href="/ai-recommendations">
                  <Button variant="outline" size="sm" className="text-xs font-bold border-emerald-600 text-emerald-800 dark:text-emerald-300 gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Get AI Recommendation</span>
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* STEP BUTTON CONTROLS */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
          {step > 1 ? (
            <Button
              variant="outline"
              onClick={prevStep}
              className="text-xs font-bold h-11 px-5 rounded-xl border-slate-300"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              <span>Back</span>
            </Button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <Button
              onClick={nextStep}
              className="bg-teal-900 hover:bg-teal-950 text-white font-bold text-xs h-11 px-6 rounded-xl shadow-xs gap-1.5"
            >
              <span>Continue to Step {step + 1}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              onClick={() => onComplete({ crop, quantityKg, qualityGrade, preferredMarket, minPricePerKg, estimatedValue })}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs h-11 px-8 rounded-xl shadow-md gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Create Selling Request</span>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
