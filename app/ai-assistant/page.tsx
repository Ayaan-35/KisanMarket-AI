"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { PageHeader } from "@/components/common/page-header";
import { ChatMessageBubble } from "@/components/assistant/chat-message-bubble";
import { SuggestionChips } from "@/components/assistant/suggestion-chips";
import { VoiceButton } from "@/components/common/voice-button";
import { DealBookingModal } from "@/components/common/deal-booking-modal";
import { MOCK_CHAT_MESSAGES, ChatMessage } from "@/lib/mock-data";
import { aiAssistantService } from "@/lib/services/ai-assistant-service";
import { useAuth } from "@/lib/auth-context";
import { Bot, Send, Globe, Sparkles, Lock, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AIAssistantPage() {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(MOCK_CHAT_MESSAGES);
  const [inputQuery, setInputQuery] = useState("");
  const [activeLang, setActiveLang] = useState<"HI" | "EN" | "MR">("HI");
  const [isTyping, setIsTyping] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<any>(null);

  const handleSendMessage = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `MSG-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      language: activeLang,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery("");
    setIsTyping(true);

    try {
      const userCrop = user?.crops ? user.crops.split(",")[0].trim() : "Tomato";
      const userDistrict = user?.district || "Nashik";
      const userName = user?.full_name || "Farmer";

      const apiResult = await aiAssistantService.askAdvisoryBot(
        textToSend,
        userCrop,
        userDistrict,
        userName,
        user?.state,
        user?.farm_size,
        user?.crops
      );
      setIsTyping(false);

      if (apiResult && apiResult.advice) {
        const aiMsg: ChatMessage = {
          id: `MSG-AI-${Date.now()}`,
          sender: "assistant",
          text: apiResult.advice,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          language: activeLang,
        };
        setMessages((prev) => [...prev, aiMsg]);
        return;
      }
    } catch {
      // Fallback logic
    }

    setIsTyping(false);

    let aiText = "मैंने आपके सवाल का विश्लेषण किया है। मुंबई वाशी मंडी में वर्तमान भाव ₹27.00/किग्रा चल रहा है।";
    let hasCard = false;

    if (textToSend.includes("500") || textToSend.includes("कहाँ") || textToSend.includes("बेचना") || textToSend.includes("where")) {
      aiText = `आपके 500 किलो उत्पाद के लिए मुंबई वाशी मंडी सबसे लाभदायक विकल्प है। अनुमानित शुद्ध प्राप्ति ₹12,300 है।`;
      hasCard = true;
    } else if (textToSend.includes("भाव") || textToSend.includes("rate") || textToSend.includes("price")) {
      aiText = "आज के ताज़ा मंडी भाव:\n1. मुंबई वाशी APMC: ₹27.00/किग्रा (+₹1.50)\n2. नासिक APMC: ₹26.50/किग्रा (+₹0.80)\n3. पुणे APMC: ₹25.80/किग्रा (-₹0.20)";
    } else if (textToSend.includes("खरीदार") || textToSend.includes("buyer")) {
      aiText = "सहयाद्री एग्रो प्रोसेसिंग और रिलायंस फ्रेश एपीएमसी मंडी में आपके लोट के लिए ₹27.00 - ₹27.50 का सीधा ऑफर दे रहे हैं।";
    }

    const aiMsg: ChatMessage = {
      id: `MSG-AI-${Date.now()}`,
      sender: "assistant",
      text: aiText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      language: activeLang,
      recommendationCard: hasCard
        ? {
            marketName: "Mumbai Vashi APMC",
            netRealization: 12300,
            pricePerKg: 27.00,
            transportCost: 950,
            demandLevel: "बहुत अधिक (Very High)",
            qualityMatch: "उत्कृष्ट (Grade A Match)",
          }
        : undefined,
    };

    setMessages((prev) => [...prev, aiMsg]);
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  const handleOpenBooking = (dealData?: any) => {
    setSelectedDeal(dealData || { marketName: "Mumbai Vashi APMC", estimatedNet: 12300, pricePerKg: 27.00 });
    setBookingModalOpen(true);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar className="hidden lg:flex" />
      <MobileNav isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex flex-col flex-1 h-full min-w-0 overflow-hidden">
        <Header onMobileMenuOpen={() => setMobileMenuOpen(true)} />

        <main className="flex-1 flex flex-col h-full min-h-0 p-4 md:p-6 lg:p-8 space-y-4 overflow-hidden">
          <PageHeader
            title="KisanMarket AI Assistant"
            subtitle="Ask about prices, markets, buyers and selling decisions in your preferred language."
            badgeText="Multilingual Agritech Assistant"
            icon={<Bot className="w-4 h-4 text-emerald-400" />}
            actionButton={
              <div className="flex items-center gap-2">
                <Button
                  onClick={handleClearChat}
                  variant="outline"
                  size="sm"
                  className="h-8 px-2.5 text-xs text-slate-400 hover:text-red-400 border-slate-700 bg-slate-900 rounded-xl"
                  title="Clear Chat History"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Clear Chat</span>
                </Button>

                <div className="flex items-center gap-1.5 bg-teal-950/80 p-1.5 rounded-xl border border-teal-800">
                  <Globe className="w-4 h-4 text-teal-300 ml-1" />
                  {(["HI", "EN", "MR"] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setActiveLang(lang)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        activeLang === lang
                          ? "bg-emerald-600 text-white shadow-2xs"
                          : "text-teal-200 hover:text-white"
                      }`}
                    >
                      {lang === "HI" ? "हिंदी" : lang === "EN" ? "English" : "मराठी"}
                    </button>
                  ))}
                </div>
              </div>
            }
          />

          <div className="flex-1 overflow-y-auto p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xs">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-6 space-y-2">
                <Bot className="w-10 h-10 text-emerald-500 opacity-60" />
                <p className="text-sm font-semibold text-slate-300">
                  Hello {user?.full_name || "Farmer"}! Ask me anything about mandi prices, buyers, or selling decisions.
                </p>
                <p className="text-xs text-slate-500 max-w-sm">
                  Context is active for {user?.district || "Nashik"} district • Primary crop: {user?.crops || "Tomato"}
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="space-y-2">
                  <ChatMessageBubble message={msg} />
                  {msg.recommendationCard && (
                    <div className="max-w-3xl mr-auto pl-11">
                      <Button
                        onClick={() => handleOpenBooking(msg.recommendationCard)}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs h-9 px-4 rounded-xl gap-1.5 shadow-2xs"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Lock Recommended Deal (₹12,300 Net)</span>
                      </Button>
                    </div>
                  )}
                </div>
              ))
            )}

            {isTyping && (
              <div className="max-w-xs mr-auto pl-11">
                <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl text-xs text-slate-500 font-semibold animate-pulse flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-spin" />
                  <span>Kisan AI is computing optimal response...</span>
                </div>
              </div>
            )}
          </div>

          <div className="shrink-0">
            <SuggestionChips onSelectPrompt={(text) => handleSendMessage(text)} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2 bg-white dark:bg-slate-900 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md shrink-0"
          >
            <VoiceButton onTranscript={(text) => handleSendMessage(text)} />

            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder={
                activeLang === "HI"
                  ? "अपना सवाल लिखें... (जैसे: कहाँ बेचना फायदेमंद रहेगा?)"
                  : "Type your farming query here..."
              }
              className="flex-1 bg-transparent border-none text-xs sm:text-sm font-medium focus:ring-0 focus:outline-none text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />

            <Button
              type="submit"
              className="bg-teal-900 hover:bg-teal-950 text-white font-bold text-xs h-10 px-5 rounded-xl shadow-2xs gap-1.5 shrink-0"
            >
              <span>Send</span>
              <Send className="w-4 h-4" />
            </Button>
          </form>

          <DealBookingModal
            isOpen={bookingModalOpen}
            onClose={() => setBookingModalOpen(false)}
            dealData={selectedDeal}
          />
        </main>
      </div>
    </div>
  );
}
