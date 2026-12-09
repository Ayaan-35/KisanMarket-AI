"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Store,
  Sparkles,
  TrendingUp,
  Bot,
  Users,
  Settings,
  Leaf,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface SidebarProps {
  currentRoute?: string;
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname() || "/";
  const { user } = useAuth();
  const displayName = user?.full_name || "Farmer";
  const displayDistrict = user?.district || "Nashik";
  const displayState = user?.state || "Maharashtra";
  const initial = displayName[0] ? displayName[0].toUpperCase() : "F";

  const navItems = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard, badge: null },
    { label: "Market Prices", href: "/market-prices", icon: Store, badge: "Live" },
    { label: "AI Recommendations", href: "/ai-recommendations", icon: Sparkles, badge: "Best" },
    { label: "Sell Produce", href: "/sell-produce", icon: TrendingUp, badge: null },
    { label: "AI Assistant", href: "/ai-assistant", icon: Bot, badge: "Kisan AI" },
    { label: "Buyers & Deals", href: "/buyers-deals", icon: Users, badge: "3 New" },
    { label: "Profile & Settings", href: "/profile-settings", icon: Settings, badge: null },
  ];

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-teal-950 text-white w-64 shrink-0 border-r border-teal-900/60 select-none shadow-xl",
        className
      )}
    >
      {/* Brand Header */}
      <div className="p-5 border-b border-teal-900/80">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-teal-950 shadow-md group-hover:scale-105 transition-transform">
            <Leaf className="w-6 h-6 fill-current stroke-[2.5]" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight text-white font-heading">
                KisanMarket
              </span>
              <span className="text-xs font-bold px-1.5 py-0.2 bg-emerald-500/30 text-emerald-300 rounded border border-emerald-500/40">
                AI
              </span>
            </div>
            <span className="text-[11px] font-medium text-teal-300/80 tracking-wide">
              Sell Smarter. Earn Better.
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-teal-400/70">
            Main Menu
          </p>
        </div>

        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                isActive
                  ? "bg-emerald-600/90 text-white font-semibold shadow-sm border border-emerald-500/50"
                  : "text-teal-100/80 hover:bg-teal-900/70 hover:text-white"
              )}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={cn(
                    "w-5 h-5 transition-colors",
                    isActive ? "text-white" : "text-teal-300/80 group-hover:text-emerald-400"
                  )}
                />
                <span>{item.label}</span>
              </div>

              {item.badge ? (
                <span
                  className={cn(
                    "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                    isActive
                      ? "bg-emerald-950 text-emerald-200"
                      : "bg-teal-900 text-teal-200 border border-teal-800"
                  )}
                >
                  {item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>

      {/* FPO Info Banner */}
      <div className="mx-3 my-2 p-3 rounded-xl bg-teal-900/40 border border-teal-800/80 text-xs space-y-1">
        <div className="flex items-center justify-between font-semibold text-emerald-300">
          <span>Active FPO Hub</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        </div>
        <p className="text-teal-200/90 font-medium truncate">{displayDistrict} APMC Hub</p>
        <p className="text-[10px] text-teal-400/80">{displayState}</p>
      </div>

      {/* Bottom Profile Section */}
      <div className="p-3 border-t border-teal-900/80 bg-teal-950/80">
        <Link
          href="/profile-settings"
          className="flex items-center justify-between p-2 rounded-xl bg-teal-900/50 hover:bg-teal-900/80 transition-colors cursor-pointer border border-teal-800/50"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Avatar className="h-9 w-9 border-2 border-emerald-500/60">
              <AvatarFallback className="bg-emerald-800 text-white font-bold">
                {initial}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold text-white truncate">
                {displayName} Ji
              </span>
              <span className="text-[11px] text-teal-300/80 truncate">
                {displayDistrict}, {displayState}
              </span>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-teal-400 shrink-0" />
        </Link>
      </div>
    </aside>
  );
}
