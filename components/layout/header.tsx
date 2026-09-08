"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Bell,
  Globe,
  Menu,
  ChevronDown,
  Search,
  LogOut,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  onMobileMenuOpen?: () => void;
}

export function Header({ onMobileMenuOpen }: HeaderProps) {
  const { user, logout } = useAuth();
  const [activeLang, setActiveLang] = useState<"EN" | "HI" | "MR">("EN");
  const [unreadNotifications, setUnreadNotifications] = useState(2);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const displayName = user?.full_name || "Farmer";
  const userDistrict = user?.district ? `${user.district}, ${user.state || 'Maharashtra'}` : "Nashik APMC Hub";
  const initial = displayName[0] ? displayName[0].toUpperCase() : "F";

  return (
    <header className="sticky top-0 z-30 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 shadow-xs">
      <div className="h-16 px-4 md:px-6 flex items-center justify-between gap-4">
        {/* Left Section: Mobile Menu Button & Location Indicator */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onMobileMenuOpen}
            className="md:hidden text-slate-700 dark:text-slate-200"
            aria-label="Open Mobile Menu"
          >
            <Menu className="w-6 h-6" />
          </Button>

          {/* Location / Market Indicator Pill */}
          <div className="hidden sm:flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/80 px-3 py-1.5 rounded-full text-xs text-emerald-900 dark:text-emerald-200 shadow-2xs">
            <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span className="font-semibold truncate max-w-[200px] lg:max-w-none">
              {userDistrict}
            </span>
          </div>
        </div>

        {/* Center / Search Quick Hint (Desktop) */}
        <div className="hidden lg:flex items-center relative max-w-sm w-full">
          <Search className="w-4 h-4 absolute left-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search APMC mandi, crop, or buyer..."
            className="w-full pl-9 pr-4 py-1.5 bg-slate-100 dark:bg-slate-800 border-none rounded-full text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600/50 text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
        </div>

        {/* Right Section: Language Toggle, Notifications, Profile */}
        <div className="flex items-center gap-3">
          {/* Language Selector Pill */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-full border border-slate-200/80 dark:border-slate-700">
            {(["EN", "HI", "MR"] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => setActiveLang(lang)}
                className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all ${
                  activeLang === lang
                    ? "bg-teal-900 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {lang === "EN" ? "EN" : lang === "HI" ? "हिं" : "मराठी"}
              </button>
            ))}
          </div>

          {/* Notifications Button */}
          <button
            onClick={() => {
              setUnreadNotifications(0);
              alert("Notifications:\n1. Mumbai Vashi APMC prices up by ₹1.50/kg\n2. Sahyadri Agro requested 500 kg Red Onion lot.");
            }}
            className="relative p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifications > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-600 rounded-full ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>

          {/* Profile Dropdown */}
          <div className="relative border-l border-slate-200 dark:border-slate-800 pl-2">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 p-1.5 rounded-xl transition-colors"
            >
              <Avatar className="h-8 w-8 border border-emerald-600/40">
                <AvatarFallback className="bg-teal-900 text-white font-bold text-xs">
                  {initial}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:flex flex-col">
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate max-w-[120px]">
                  {displayName}
                </span>
                <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                  Verified Farmer
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl py-1 z-50">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{displayName}</p>
                  <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
                </div>
                <Link
                  href="/profile-settings"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <UserIcon className="w-3.5 h-3.5 text-emerald-500" />
                  Profile & Settings
                </Link>
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-left"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Log Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
