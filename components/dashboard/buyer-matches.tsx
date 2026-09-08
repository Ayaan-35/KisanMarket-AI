import React from "react";
import { Buyer } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Building2, MapPin, Scale, PhoneCall, CheckCircle2, ShieldCheck } from "lucide-react";

interface BuyerMatchesProps {
  buyers: Buyer[];
  onContactBuyer?: (buyer: Buyer) => void;
}

export function BuyerMatches({ buyers, onContactBuyer }: BuyerMatchesProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span>Verified Buyer Matches</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              3 Direct Bids Available
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Institutional aggregators and FPO partners interested in your 500 kg Red Onion lot
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {buyers.map((buyer) => (
          <Card
            key={buyer.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden hover:border-emerald-300 transition-all flex flex-col justify-between"
          >
            <CardHeader className="p-4 pb-2 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-300 flex items-center justify-center font-bold shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-tight">
                      {buyer.name}
                    </CardTitle>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {buyer.company}
                    </p>
                  </div>
                </div>

                <StatusBadge type="verified" value={buyer.verificationBadge} />
              </div>
            </CardHeader>

            <CardContent className="p-4 pt-1 space-y-3 flex-1 flex flex-col justify-between">
              {/* Financial Offer & Requirement */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Offered Bid Price:</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl font-black text-emerald-700 dark:text-emerald-400">
                      ₹{buyer.offeredPricePerKg.toFixed(2)}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">/kg</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                  <span className="flex items-center gap-1">
                    <Scale className="w-3.5 h-3.5 text-teal-600" />
                    Required Lot:
                  </span>
                  <span className="font-bold">{buyer.requiredQuantityKg} kg</span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    Drop Location:
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[130px]">
                    {buyer.location}
                  </span>
                </div>
              </div>

              {/* Action */}
              <Button
                onClick={() => onContactBuyer?.(buyer) || alert(`Initiating direct deal view with ${buyer.name}...`)}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs h-9 rounded-xl gap-2 shadow-xs"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Contact / View Deal</span>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
