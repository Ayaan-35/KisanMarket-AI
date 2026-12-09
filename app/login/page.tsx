"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { SiteHeader } from "@/components/layout/site-header";
import {
  Sprout,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError("");

    const trimmedEmail = email.toLowerCase().trim();
    if (!trimmedEmail || !password) {
      setError("Please fill in both email and password.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(trimmedEmail, password, rememberMe);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to log in. Please check your credentials.";
      setError(msg);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5EE] text-[#1C241E]">
      <SiteHeader />

      <div className="flex-1 flex items-center justify-center p-4 md:p-6">
        <div className="w-full max-w-md bg-white border border-[#DFD9C8] rounded-3xl shadow-sm p-6 md:p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-[#14452F] flex items-center justify-center text-[#FACC15]">
              <Sprout className="w-7 h-7 stroke-[2.2]" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#14452F] font-heading">
              Farmer Sign In
            </h1>
            <p className="text-sm text-[#4A564D]">
              Access your dashboard, crop listings, and mandi insights
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-[#B91C1C] text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C241E] mb-1.5">
                Email Address / ईमेल
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#4A564D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="farmer@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full h-11 bg-[#FAF8F3] border border-[#DFD9C8] rounded-xl pl-10 pr-3 text-sm text-[#1C241E] placeholder:text-[#6B766E] focus:outline-none focus:bg-white focus:border-[#14452F] disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C241E] mb-1.5">
                Password / पासवर्ड
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#4A564D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full h-11 bg-[#FAF8F3] border border-[#DFD9C8] rounded-xl pl-10 pr-10 text-sm text-[#1C241E] placeholder:text-[#6B766E] focus:outline-none focus:bg-white focus:border-[#14452F] disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isSubmitting}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A564D] hover:text-[#1C241E]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-[#4A564D] cursor-pointer select-none font-medium">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={isSubmitting}
                  className="w-4 h-4 rounded accent-[#14452F]"
                />
                <span>Keep me signed in</span>
              </label>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="km-btn-press w-full h-12 bg-[#14452F] hover:bg-[#0E3423] text-white font-semibold rounded-xl flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Log In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>

          <div className="pt-4 text-center border-t border-[#EFECE2] space-y-3">
            <p className="text-sm text-[#4A564D]">
              New to KisanMarket AI?{" "}
              <Link href="/signup" className="text-[#14452F] font-bold hover:underline">
                Create Farmer Account
              </Link>
            </p>
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#4A564D]">
              <ShieldCheck className="w-4 h-4 text-[#2E7D32]" />
              <span>Protected by Supabase Auth</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
