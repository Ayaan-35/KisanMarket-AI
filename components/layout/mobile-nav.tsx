"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X,
  LayoutDashboard,
  Store,
  Sparkles,
  TrendingUp,
  Bot,
  Users,
  Settings,
  Leaf,
  MapPin,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  currentRoute?: string;
}

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const pathname = usePathname() || "/";
  const { user } = useAuth();
  const displayName = user?.full_name || "Farmer";
  const displayDistrict = user?.district || "Nashik";
  const displayState = user?.state || "Maharashtra";
  const initial = displayName[0] ? displayName[0].toUpperCase() : "F";

  if (!isOpen) return null;

  const navItems = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Market Prices", href: "/market-prices", icon: Store, badge: "Live" },
    { label: "AI Recommendations", href: "/ai-recommendations", icon: Sparkles, badge: "Best" },
    { label: "Sell Produce", href: "/sell-produce", icon: TrendingUp },
    { label: "AI Assistant", href: "/ai-assistant", icon: Bot, badge: "Kisan AI" },
    { label: "Buyers & Deals", href: "/buyers-deals", icon: Users, badge: "3 New" },
    { label: "Profile & Settings", href: "/profile-settings", icon: Settings },
  ];

  return (
    <div className="fixed inset-0 z-50 md:hidden flex">
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div className="relative flex flex-col w-4/5 max-w-xs bg-teal-950 text-white h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
        {/* Header */}
        <div className="p-4 border-b border-teal-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-teal-950">
              <Leaf className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h2 className="font-bold text-base text-white">KisanMarket AI</h2>
              <p className="text-[10px] text-teal-300">Sell Smarter. Earn Better.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-teal-300 hover:text-white hover:bg-teal-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Location pill */}
        <div className="p-3 bg-teal-900/50 border-b border-teal-900/80">
          <div className="flex items-center gap-2 text-xs text-emerald-300">
            <MapPin className="w-4 h-4 shrink-0" />
            <span className="truncate">{displayDistrict} APMC Hub</span>
          </div>
        </div>

        {/* Links */}
        <div className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center justify-between px-3 py-3 rounded-xl text-sm font-medium transition-all",
                  isActive
                    ? "bg-emerald-600 text-white font-semibold shadow-xs"
                    : "text-teal-100/90 hover:bg-teal-900/70"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 text-emerald-400" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-900 text-emerald-200">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Footer Farmer Profile */}
        <div className="p-3 border-t border-teal-900 bg-teal-950">
          <Link
            href="/profile-settings"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <Avatar className="h-10 w-10 border-2 border-emerald-500">
              <AvatarFallback className="bg-emerald-800 text-white">
                {initial}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold text-white truncate">
                {displayName} Ji
              </span>
              <span className="text-xs text-teal-300 truncate">
                {displayDistrict}, {displayState}
              </span>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
