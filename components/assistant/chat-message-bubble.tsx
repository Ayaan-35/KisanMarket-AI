import React from "react";
import { ChatMessage } from "@/lib/mock-data";
import { Bot, User, Award, ArrowRight, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface ChatMessageBubbleProps {
  message: ChatMessage;
}

export function ChatMessageBubble({ message }: ChatMessageBubbleProps) {
  const isUser = message.sender === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"} items-start max-w-3xl ${isUser ? "ml-auto" : "mr-auto"}`}>
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs ${
          isUser
            ? "bg-teal-900 text-white"
            : "bg-emerald-600 text-white"
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      {/* Bubble Content */}
      <div className="space-y-2 max-w-xl">
        <div
          className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-2xs ${
            isUser
              ? "bg-teal-900 text-white rounded-tr-none font-medium"
              : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-tl-none font-normal"
          }`}
        >
          <p>{message.text}</p>
        </div>

        {/* Embedded Recommendation Card if present */}
        {message.recommendationCard && (
          <Card className="bg-gradient-to-br from-emerald-900 to-teal-950 text-white border border-emerald-700 shadow-md rounded-2xl overflow-hidden mt-2">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                  <Award className="w-4 h-4 fill-current" />
                  <span>🥇 {message.recommendationCard.marketName}</span>
                </div>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-800 text-emerald-200 border border-emerald-700">
                  AI Recommendation
                </span>
              </div>

              <div className="p-3 rounded-xl bg-teal-950/80 border border-teal-800 space-y-1">
                <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider block">
                  Estimated Net Realization
                </span>
                <div className="text-2xl font-black text-amber-300">
                  ₹{message.recommendationCard.netRealization.toLocaleString("en-IN")}
                </div>
                <p className="text-[11px] text-teal-200">
                  Rate: <strong>₹{message.recommendationCard.pricePerKg}/kg</strong> | Freight: <strong>-₹{message.recommendationCard.transportCost}</strong>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] text-teal-100">
                <div>
                  <span className="text-teal-400 block">Buyer Demand:</span>
                  <span className="font-bold">{message.recommendationCard.demandLevel}</span>
                </div>
                <div>
                  <span className="text-teal-400 block">Quality Suitability:</span>
                  <span className="font-bold">{message.recommendationCard.qualityMatch}</span>
                </div>
              </div>

              <Link href="/ai-recommendations" className="block pt-1">
                <Button size="sm" className="w-full bg-emerald-500 hover:bg-emerald-600 text-teal-950 font-bold text-xs h-8 rounded-lg gap-1">
                  <span>View Full AI Analysis</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        <span className="text-[10px] text-slate-400 block font-medium px-1">
          {message.timestamp}
        </span>
      </div>
    </div>
  );
}
