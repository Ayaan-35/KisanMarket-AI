"use client";

import React from "react";
import { CheckCircle2, Sparkles, X, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface SellingSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  requestData: any;
}

export function SellingSuccessModal({ isOpen, onClose, requestData }: SellingSuccessModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={onClose} />

      {/* Dialog */}
      <div className="relative bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-emerald-200 dark:border-emerald-800 z-10 space-y-5 text-center animate-in zoom-in-95 duration-200">
        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-300 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-10 h-10 stroke-[2.5]" />
        </div>

        <div className="space-y-1">
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
            Selling Request Created! 🎉
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Your lot listing for <strong>{requestData?.quantityKg || 500} kg {requestData?.crop || "Red Onion"}</strong> has been submitted to verified APMC buyers & aggregators.
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-left text-xs space-y-1">
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">Listing ID:</span>
            <span className="font-bold text-slate-900 dark:text-slate-100">REQ-2026-8842</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">Target Market:</span>
            <span className="font-bold text-emerald-800 dark:text-emerald-300">{requestData?.preferredMarket || "Mumbai Vashi APMC"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">Est. Gross Realization:</span>
            <span className="font-bold text-slate-900 dark:text-slate-100">₹{(requestData?.estimatedValue || 13500).toLocaleString("en-IN")}</span>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <Link href="/buyers-deals" className="block w-full">
            <Button className="w-full bg-teal-900 hover:bg-teal-950 text-white font-bold text-xs h-11 rounded-xl gap-2 shadow-xs">
              <span>View Buyer Matches</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>

          <Button variant="ghost" onClick={onClose} className="w-full text-xs font-semibold text-slate-500">
            Close & Return
          </Button>
        </div>
      </div>
    </div>
  );
}
