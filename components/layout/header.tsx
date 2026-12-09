"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Menu,
  ChevronDown,
  Search,
  LogOut,
  User as UserIcon,
  ShoppingBasket,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  onMobileMenuOpen?: () => void;
}

export function Header({ onMobileMenuOpen }: HeaderProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [quickQuery, setQuickQuery] = useState("");
  const [activeLang, setActiveLang] = useState<"EN" | "HI" | "MR">("EN");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const displayName = user?.full_name || "Farmer";
  const userDistrict = user?.district
    ? `${user.district}, ${user.state || "Maharashtra"}`
    : "Nashik APMC Hub";
  const initial = displayName[0] ? displayName[0].toUpperCase() : "F";

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    router.push(q ? `/marketplace?q=${encodeURIComponent(q)}` : "/marketplace");
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-[#FAF8F3]/95 backdrop-blur border-b border-[#DFD9C8]">
      <div className="h-16 px-4 md:px-6 flex items-center justify-between gap-4">
        {/* Left Section */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onMobileMenuOpen}
            className="lg:hidden text-[#1C241E] hover:bg-[#EFECE2]"
            aria-label="Open Mobile Menu"
          >
            <Menu className="w-6 h-6" />
          </Button>

          <div className="hidden sm:flex items-center gap-2 bg-white border border-[#DFD9C8] px-3 py-1.5 rounded-full text-xs text-[#14452F]">
            <MapPin className="w-3.5 h-3.5 text-[#2E7D32] shrink-0" />
            <span className="font-semibold truncate max-w-[200px] lg:max-w-none">
              {userDistrict}
            </span>
          </div>
        </div>

        {/* Center Search */}
        <form onSubmit={handleQuickSearch} className="hidden md:flex items-center relative max-w-sm w-full">
          <Search className="w-4 h-4 absolute left-3 text-[#4A564D]" />
          <input
            type="text"
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            placeholder="Search marketplace crops or district..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-[#DFD9C8] rounded-full text-xs focus:outline-none focus:ring-2 focus:ring-[#2E7D32]/30 text-[#1C241E] placeholder:text-[#6B766E]"
          />
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <Link
            href="/marketplace"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFECE2] hover:bg-[#E4DEC9] text-[#14452F] text-xs font-bold transition-colors"
          >
            <ShoppingBasket className="w-3.5 h-3.5" />
            <span>Marketplace</span>
          </Link>

          <div className="flex items-center bg-[#EFECE2] p-0.5 rounded-full border border-[#DFD9C8]">
            {(["EN", "HI", "MR"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setActiveLang(lang)}
                className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
                  activeLang === lang
                    ? "bg-[#14452F] text-white"
                    : "text-[#4A564D] hover:text-[#1C241E]"
                }`}
              >
                {lang === "EN" ? "EN" : lang === "HI" ? "हिं" : "मराठी"}
              </button>
            ))}
          </div>

          {user ? (
            <div className="relative border-l border-[#DFD9C8] pl-2.5">
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 text-left hover:bg-[#EFECE2] p-1.5 rounded-xl transition-colors"
              >
                <Avatar className="h-8 w-8 border border-[#2E7D32]/40">
                  <AvatarFallback className="bg-[#14452F] text-white font-bold text-xs">
                    {initial}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden sm:flex flex-col">
                  <span className="text-xs font-bold text-[#1C241E] truncate max-w-[120px]">
                    {displayName}
                  </span>
                  <span className="text-[10px] text-[#2E7D32] font-semibold">
                    Verified Farmer
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#4A564D] hidden sm:block" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-[#DFD9C8] rounded-xl shadow-lg py-1 z-50">
                  <div className="px-3 py-2 border-b border-[#EFECE2]">
                    <p className="text-xs font-bold text-[#1C241E] truncate">{displayName}</p>
                    <p className="text-[10px] text-[#4A564D] truncate">{user?.email}</p>
                  </div>
                  <Link
                    href="/profile-settings"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs text-[#1C241E] hover:bg-[#F7F5EE]"
                  >
                    <UserIcon className="w-3.5 h-3.5 text-[#2E7D32]" />
                    Profile &amp; Settings
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#B91C1C] hover:bg-red-50 text-left"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="px-3.5 py-1.5 rounded-xl bg-[#14452F] text-white text-xs font-semibold hover:bg-[#0E3423]"
            >
              Log In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
