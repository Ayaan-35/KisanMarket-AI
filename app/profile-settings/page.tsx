"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { PageHeader } from "@/components/common/page-header";
import { useAuth } from "@/lib/auth-context";
import { marketplaceService } from "@/lib/services/marketplace-service";
import { MarketplaceProduct } from "@/lib/types/marketplace";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  User,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Save,
  Tractor,
  Settings,
  Wheat,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

export default function ProfileSettingsPage() {
  const { user, updateProfile, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [myListings, setMyListings] = useState<MarketplaceProduct[]>([]);

  const [fullName, setFullName] = useState(user?.full_name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [mobile, setMobile] = useState(user?.mobile || "");
  const [state, setState] = useState(user?.state || "Maharashtra");
  const [district, setDistrict] = useState(user?.district || "Nashik");
  const [village, setVillage] = useState(user?.village || "");
  const [crops, setCrops] = useState(user?.crops || "Red Onion, Tomato");
  const [farmSize, setFarmSize] = useState(user?.farm_size || "5 Acres");
  const [language, setLanguage] = useState(user?.preferred_language || "HI");

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || "");
      setEmail(user.email || "");
      setMobile(user.mobile || "");
      setState(user.state || "Maharashtra");
      setDistrict(user.district || "Nashik");
      setVillage(user.village || "");
      setCrops(user.crops || "Red Onion, Tomato");
      setFarmSize(user.farm_size || "5 Acres");
      setLanguage(user.preferred_language || "HI");
      marketplaceService.getMyListings().then(setMyListings).catch(() => null);
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveError("");
    setSavedSuccess(false);
    try {
      await updateProfile({
        full_name: fullName,
        mobile,
        state,
        district,
        village,
        crops,
        farm_size: farmSize,
        preferred_language: language,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: unknown) {
      setSaveError(
        err instanceof Error ? err.message : "Failed to update profile. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const initial = fullName[0] ? fullName[0].toUpperCase() : "F";

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F7F5EE]">
      <Sidebar className="hidden lg:flex" />
      <MobileNav isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex flex-col flex-1 h-full min-w-0 overflow-hidden">
        <Header onMobileMenuOpen={() => setMobileMenuOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-6">
          <PageHeader
            title="Profile & Account Settings"
            subtitle="Manage your verified farmer profile, farm location, primary crops, and active marketplace listings."
            badgeText="Farmer Account"
            icon={<Settings className="w-4 h-4 text-[#FACC15]" />}
          />

          {savedSuccess && (
            <div className="flex items-center gap-2.5 p-3.5 bg-white border-2 border-[#2E7D32] rounded-xl text-[#14452F] text-sm font-semibold">
              <CheckCircle2 className="w-5 h-5 text-[#2E7D32] shrink-0" />
              <span>Your profile details have been updated in Supabase.</span>
            </div>
          )}

          {saveError && (
            <div className="flex items-center gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-[#B91C1C] text-sm font-semibold">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Summary Card */}
            <div className="lg:col-span-4 space-y-6">
              <Card className="border-[#DFD9C8] bg-white shadow-2xs rounded-2xl">
                <CardContent className="pt-6 text-center space-y-4">
                  <Avatar className="h-20 w-20 mx-auto border-2 border-[#14452F]">
                    <AvatarFallback className="bg-[#14452F] text-[#FACC15] font-bold text-2xl">
                      {initial}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="text-lg font-bold text-[#1C241E]">{fullName || "Farmer"}</h2>
                    <p className="text-xs text-[#4A564D] font-medium">{email}</p>
                    <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFECE2] text-[#14452F] text-xs font-semibold border border-[#DFD9C8]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#2E7D32]" />
                      Verified Farmer Account
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#EFECE2] text-left space-y-2.5 text-xs text-[#4A564D]">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#D98A00]" /> District
                      </span>
                      <span className="font-semibold text-[#1C241E]">{district}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Tractor className="w-3.5 h-3.5 text-[#14452F]" /> Farm Size
                      </span>
                      <span className="font-semibold text-[#1C241E]">{farmSize}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Wheat className="w-3.5 h-3.5 text-[#2E7D32]" /> Crops
                      </span>
                      <span className="font-semibold text-[#14452F] truncate max-w-[140px]">
                        {crops}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {myListings.length > 0 && (
                <Card className="border-[#DFD9C8] bg-white shadow-2xs rounded-2xl">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold text-[#14452F]">
                      Your Marketplace Listings ({myListings.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    {myListings.map((item) => (
                      <Link
                        key={item.id}
                        href={`/marketplace/${item.id}`}
                        className="flex items-center justify-between p-3 rounded-xl bg-[#FAF8F3] border border-[#DFD9C8] hover:bg-[#EFECE2] transition-colors text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#1C241E]">{item.name}</p>
                          <p className="text-[#4A564D] tabular-nums">
                            {item.quantity_available} {item.unit} • ₹{item.price_per_unit}/{item.unit}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#14452F]" />
                      </Link>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Editable Profile Fields */}
            <div className="lg:col-span-8 space-y-6">
              <Card className="border-[#DFD9C8] bg-white shadow-2xs rounded-2xl">
                <CardHeader className="pb-3 border-b border-[#EFECE2]">
                  <CardTitle className="text-sm font-bold flex items-center gap-2 text-[#14452F]">
                    <User className="w-4 h-4 text-[#2E7D32]" /> Farmer Personal Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#1C241E] mb-1">
                        Full Name / पूरा नाम
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full h-11 bg-[#FAF8F3] border border-[#DFD9C8] rounded-xl px-3 text-sm text-[#1C241E] focus:outline-none focus:bg-white focus:border-[#14452F]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1C241E] mb-1">
                        Email Address / ईमेल
                      </label>
                      <input
                        type="email"
                        disabled
                        value={email}
                        className="w-full h-11 bg-[#EFECE2] border border-[#DFD9C8] rounded-xl px-3 text-sm text-[#4A564D] cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#1C241E] mb-1">
                        Mobile Number / मोबाइल नंबर
                      </label>
                      <input
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        className="w-full h-11 bg-[#FAF8F3] border border-[#DFD9C8] rounded-xl px-3 text-sm text-[#1C241E] focus:outline-none focus:bg-white focus:border-[#14452F]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1C241E] mb-1">
                        Preferred Language / भाषा
                      </label>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full h-11 bg-[#FAF8F3] border border-[#DFD9C8] rounded-xl px-3 text-sm text-[#1C241E] focus:outline-none focus:bg-white focus:border-[#14452F]"
                      >
                        <option value="HI">Hindi (हिंदी)</option>
                        <option value="EN">English</option>
                        <option value="MR">Marathi (मराठी)</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-[#DFD9C8] bg-white shadow-2xs rounded-2xl">
                <CardHeader className="pb-3 border-b border-[#EFECE2]">
                  <CardTitle className="text-sm font-bold flex items-center gap-2 text-[#14452F]">
                    <MapPin className="w-4 h-4 text-[#D98A00]" /> Location &amp; Farming Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#1C241E] mb-1">
                        District / ज़िला
                      </label>
                      <input
                        type="text"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full h-11 bg-[#FAF8F3] border border-[#DFD9C8] rounded-xl px-3 text-sm text-[#1C241E] focus:outline-none focus:bg-white focus:border-[#14452F]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1C241E] mb-1">
                        State / राज्य
                      </label>
                      <input
                        type="text"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="w-full h-11 bg-[#FAF8F3] border border-[#DFD9C8] rounded-xl px-3 text-sm text-[#1C241E] focus:outline-none focus:bg-white focus:border-[#14452F]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1C241E] mb-1">
                        Village / गाँव
                      </label>
                      <input
                        type="text"
                        value={village}
                        onChange={(e) => setVillage(e.target.value)}
                        placeholder="e.g. Pimpalgaon"
                        className="w-full h-11 bg-[#FAF8F3] border border-[#DFD9C8] rounded-xl px-3 text-sm text-[#1C241E] focus:outline-none focus:bg-white focus:border-[#14452F]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#1C241E] mb-1">
                        Crops Grown / मुख्य फसलें
                      </label>
                      <input
                        type="text"
                        value={crops}
                        onChange={(e) => setCrops(e.target.value)}
                        className="w-full h-11 bg-[#FAF8F3] border border-[#DFD9C8] rounded-xl px-3 text-sm text-[#1C241E] focus:outline-none focus:bg-white focus:border-[#14452F]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1C241E] mb-1">
                        Farm Size / खेत का आकार
                      </label>
                      <input
                        type="text"
                        value={farmSize}
                        onChange={(e) => setFarmSize(e.target.value)}
                        className="w-full h-11 bg-[#FAF8F3] border border-[#DFD9C8] rounded-xl px-3 text-sm text-[#1C241E] focus:outline-none focus:bg-white focus:border-[#14452F]"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex items-center justify-between pt-2">
                <Button
                  type="button"
                  onClick={logout}
                  variant="outline"
                  className="km-btn-press border-red-200 text-[#B91C1C] hover:bg-red-50 text-sm h-11 px-5 rounded-xl font-semibold"
                >
                  Log Out Account
                </Button>

                <Button
                  type="submit"
                  disabled={isSaving}
                  className="km-btn-press bg-[#14452F] hover:bg-[#0E3423] text-white font-semibold h-11 px-6 rounded-xl flex items-center gap-2 text-sm"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? "Saving Updates..." : "Save Profile Updates"}</span>
                </Button>
              </div>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
