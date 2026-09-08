"use client";

import React, { useState } from "react";
import { CheckCircle2, ShieldCheck, Truck, MapPin, X, ArrowRight, Lock, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MOCK_FARMER } from "@/lib/mock-data";

interface DealBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  dealData?: {
    marketName: string;
    buyerName?: string;
    crop?: string;
    quantityKg?: number;
    pricePerKg?: number;
    estimatedNet?: number;
  };
}

export function DealBookingModal({ isOpen, onClose, dealData }: DealBookingModalProps) {
  const [step, setStep] = useState<"confirm" | "otp" | "success">("confirm");
  const [otp, setOtp] = useState("8842");

  if (!isOpen) return null;

  const market = dealData?.marketName || "Mumbai Vashi APMC";
  const buyer = dealData?.buyerName || "Sahyadri Agro / Mandi Aggregator";
  const crop = dealData?.crop || "Red Onion";
  const quantity = dealData?.quantityKg || 500;
  const rate = dealData?.pricePerKg || 27.00;
  const netValue = dealData?.estimatedNet || 12300;

  const handleConfirmDeal = () => setStep("otp");
  const handleVerifyOtp = () => setStep("success");

  const resetAndClose = () => {
    setStep("confirm");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs" onClick={resetAndClose} />

      {/* Modal Container */}
      <div className="relative bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-emerald-200 dark:border-emerald-800 z-10 space-y-5 animate-in zoom-in-95 duration-200">
        <button
          onClick={resetAndClose}
          className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        {/* STEP 1: CONFIRM DEAL DETAILS */}
        {step === "confirm" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  Lock & Book Selling Deal
                </h3>
                <p className="text-xs text-slate-500">Lock guaranteed slot rate with APMC buyer aggregator</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3 text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700">
                <span className="text-slate-500 font-semibold">Target Mandi:</span>
                <span className="font-extrabold text-emerald-800 dark:text-emerald-300 text-sm">{market}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 block font-medium">Buyer / Partner:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{buyer}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Crop & Quantity:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{quantity} kg {crop}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Agreed Rate:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">₹{rate.toFixed(2)}/kg</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Est. Net Realization:</span>
                  <span className="font-black text-emerald-700 dark:text-emerald-400 text-sm">₹{netValue.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2">
              <Truck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>FPO Transport Aggregation:</strong> Shared truck pickup allocated from Pimpalgaon Hub on target dispatch date.</span>
            </div>

            <Button
              onClick={handleConfirmDeal}
              className="w-full bg-teal-900 hover:bg-teal-950 text-white font-bold text-xs h-11 rounded-xl shadow-xs gap-2"
            >
              <span>Proceed to Lock Rate (Aadhaar OTP)</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* STEP 2: SIMULATED OTP VERIFICATION */}
        {step === "otp" && (
          <div className="space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-300 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Confirm OTP Signature
              </h3>
              <p className="text-xs text-slate-500">
                A 4-digit verification code was sent to registered farmer mobile ({MOCK_FARMER.phone})
              </p>
            </div>

            <div className="flex justify-center gap-2 py-2">
              {["8", "8", "4", "2"].map((num, i) => (
                <input
                  key={i}
                  type="text"
                  readOnly
                  value={num}
                  className="w-11 h-12 text-center text-lg font-black bg-slate-100 dark:bg-slate-800 border-2 border-emerald-500 rounded-xl"
                />
              ))}
            </div>

            <Button
              onClick={handleVerifyOtp}
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs h-11 rounded-xl shadow-md gap-2"
            >
              <span>Verify OTP & Lock Deal</span>
              <CheckCircle2 className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* STEP 3: SUCCESS CONFIRMATION TICKET */}
        {step === "success" && (
          <div className="space-y-4 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-300 flex items-center justify-center mx-auto shadow-inner">
              <Ticket className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-3 py-1 rounded-full border border-emerald-300">
                DEAL LOCKED & CONFIRMED ✓
              </span>
              <h3 className="text-xl font-black text-slate-900 dark:text-slate-100 pt-1">
                Booking Ticket #KM-2026-9941
              </h3>
              <p className="text-xs text-slate-500">
                Your <strong>{quantity} kg {crop}</strong> lot is locked for <strong>{market}</strong>.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-900 text-white text-left text-xs space-y-1.5 shadow-md">
              <div className="flex justify-between">
                <span className="text-emerald-300 font-semibold">Locked Net Realization:</span>
                <span className="font-black text-amber-300 text-sm">₹{netValue.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-300 font-semibold">Agreed Mandi Rate:</span>
                <span className="font-bold text-white">₹{rate.toFixed(2)}/kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-300 font-semibold">Pickup Hub:</span>
                <span className="font-bold text-white">Pimpalgaon Shared Truck #04</span>
              </div>
            </div>

            <Button onClick={resetAndClose} className="w-full bg-teal-900 hover:bg-teal-950 text-white font-bold text-xs h-11 rounded-xl">
              Done & Return to Dashboard
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
