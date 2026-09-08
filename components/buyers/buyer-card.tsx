import React from "react";
import { Buyer } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Building2, MapPin, Scale, PhoneCall, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";

interface BuyerCardProps {
  buyer: Buyer;
  onContact?: (buyer: Buyer) => void;
}

export function BuyerCard({ buyer, onContact }: BuyerCardProps) {
  const isRecommended = buyer.isRecommended;

  return (
    <Card
      className={`bg-white dark:bg-slate-900 border rounded-2xl overflow-hidden hover:border-emerald-400 transition-all flex flex-col justify-between ${
        isRecommended
          ? "border-emerald-500 shadow-md ring-2 ring-emerald-500/20"
          : "border-slate-200 dark:border-slate-800 shadow-sm"
      }`}
    >
      {isRecommended && (
        <div className="bg-emerald-600 text-white text-[11px] font-extrabold uppercase tracking-wider py-1 px-3 text-center flex items-center justify-center gap-1.5 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 fill-current text-amber-300" />
          <span>Recommended AI Match for Your Lot 🥇</span>
        </div>
      )}

      <CardHeader className="p-4 pb-2 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-300 flex items-center justify-center font-bold shrink-0 border border-teal-200 dark:border-teal-800">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                {buyer.name}
              </CardTitle>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {buyer.company}
              </p>
            </div>
          </div>

          <StatusBadge type="verified" value={buyer.verificationBadge} />
        </div>
      </CardHeader>

      <CardContent className="p-4 pt-1 space-y-3 flex-1 flex flex-col justify-between">
        {/* Financial Offer & Required Quantity */}
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Offered Rate:</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-emerald-700 dark:text-emerald-400">
                ₹{buyer.offeredPricePerKg.toFixed(2)}
              </span>
              <span className="text-xs font-semibold text-slate-500">/kg</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1 font-medium">
              <Scale className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              Required Volume:
            </span>
            <span className="font-bold text-slate-900 dark:text-slate-100">{buyer.quantityRange}</span>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 pt-1.5 border-t border-slate-200/60 dark:border-slate-700/60">
            <span className="flex items-center gap-1 font-medium">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              Location:
            </span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[140px]">
              {buyer.location}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => alert(`Buyer Details: ${buyer.name}\nRequired: ${buyer.quantityRange}\nLocation: ${buyer.location}\nVerification: ${buyer.verificationBadge}`)}
            className="text-xs font-bold border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
          >
            View Details
          </Button>

          <Button
            size="sm"
            onClick={() => onContact?.(buyer) || alert(`Initiating contact with verified buyer ${buyer.name}...`)}
            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs gap-1.5 shadow-2xs"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Contact Buyer</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
