"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { PageHeader } from "@/components/common/page-header";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  User,
  MapPin,
  Phone,
  Globe,
  Bell,
  CheckCircle2,
  ShieldCheck,
  Save,
  Tractor,
  Settings,
  Mail,
  Wheat,
  Lock,
} from "lucide-react";

export default function ProfileSettingsPage() {
  const { user, updateProfile, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Form State initialized from authenticated user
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
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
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
      setTimeout(() => setSavedSuccess(false), 2500);
    } catch {
      alert("Failed to update profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const initial = fullName[0] ? fullName[0].toUpperCase() : "F";

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar className="hidden lg:flex" />
      <MobileNav isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex flex-col flex-1 h-full min-w-0 overflow-hidden">
        <Header onMobileMenuOpen={() => setMobileMenuOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-6">
          <PageHeader
            title="Profile & Account Settings"
            subtitle="Manage your farmer profile, crops grown, preferred market location and notification settings."
            badgeText="Farmer Account Control"
            icon={<Settings className="w-4 h-4 text-emerald-400" />}
          />

          {savedSuccess && (
            <div className="flex items-center gap-2 p-3 bg-emerald-950/80 border border-emerald-800 rounded-xl text-emerald-300 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Profile details updated and saved to backend database successfully!</span>
            </div>
          )}

          <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Profile Card & Quick Info */}
            <div className="lg:col-span-4 space-y-6">
              <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <CardContent className="pt-6 text-center space-y-4">
                  <div className="relative inline-block">
                    <Avatar className="h-20 w-20 border-2 border-emerald-600 shadow-md">
                      <AvatarFallback className="bg-teal-900 text-white font-bold text-xl">
                        {initial}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {fullName || "Farmer Name"}
                    </h2>
                    <p className="text-xs text-slate-500 font-medium">{email}</p>
                    <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-[11px] font-semibold border border-emerald-300/50 dark:border-emerald-800">
                      <ShieldCheck className="w-3.5 h-3.5" /> Verified Farmer Account
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-left space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-400" /> District</span>
                      <span className="font-semibold text-slate-900 dark:text-slate-200">{district}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><Tractor className="w-3.5 h-3.5 text-slate-400" /> Farm Size</span>
                      <span className="font-semibold text-slate-900 dark:text-slate-200">{farmSize}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><Wheat className="w-3.5 h-3.5 text-slate-400" /> Primary Crops</span>
                      <span className="font-semibold text-emerald-600 truncate max-w-[130px]">{crops}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* RIGHT COLUMN: Editable Form Fields */}
            <div className="lg:col-span-8 space-y-6">
              {/* Personal Details */}
              <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
                  <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
                    <User className="w-4 h-4 text-emerald-500" /> Farmer Personal Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Full Name / पूरा नाम
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl py-2 px-3 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Email Address / ईमेल
                      </label>
                      <input
                        type="email"
                        disabled
                        value={email}
                        className="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs text-slate-500 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Mobile Number / मोबाइल नंबर
                      </label>
                      <input
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl py-2 px-3 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Preferred Language / भाषा
                      </label>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl py-2 px-3 text-xs text-slate-900 dark:text-slate-100"
                      >
                        <option value="HI">Hindi (हिंदी)</option>
                        <option value="EN">English</option>
                        <option value="MR">Marathi (मराठी)</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Location & Crop Details */}
              <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
                  <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
                    <MapPin className="w-4 h-4 text-emerald-500" /> Location & Farming Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        District / ज़िला
                      </label>
                      <input
                        type="text"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl py-2 px-3 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        State / राज्य
                      </label>
                      <input
                        type="text"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl py-2 px-3 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Village / गाँव
                      </label>
                      <input
                        type="text"
                        value={village}
                        onChange={(e) => setVillage(e.target.value)}
                        placeholder="e.g. Pimpalgaon"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl py-2 px-3 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Crops Grown / मुख्य फसलें
                      </label>
                      <input
                        type="text"
                        value={crops}
                        onChange={(e) => setCrops(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl py-2 px-3 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Farm Size / खेत का आकार
                      </label>
                      <input
                        type="text"
                        value={farmSize}
                        onChange={(e) => setFarmSize(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl py-2 px-3 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* SAVE BUTTON & LOGOUT ACTION */}
              <div className="flex items-center justify-between pt-2">
                <Button
                  type="button"
                  onClick={logout}
                  variant="outline"
                  className="border-red-300 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 text-xs py-2 px-4 rounded-xl"
                >
                  Log Out Account
                </Button>

                <Button
                  type="submit"
                  disabled={isSaving}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2 px-6 rounded-xl transition-all shadow-sm flex items-center gap-2 text-xs"
                >
                  <Save className="w-4 h-4" />
                  {isSaving ? "Saving Updates..." : "Save Profile Updates"}
                </Button>
              </div>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
