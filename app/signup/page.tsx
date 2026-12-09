"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { AuthApiError } from "@/lib/services/supabase-auth-service";
import {
  Sprout,
  User,
  Mail,
  Lock,
  Phone,
  MapPin,
  Wheat,
  ArrowRight,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Eye,
  EyeOff,
  RefreshCw,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";

type ErrorType = "rate_limit" | "duplicate_email" | "validation" | "generic" | null;

export default function SignupPage() {
  const router = useRouter();
  const { signup, resendConfirmation } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mobile, setMobile] = useState("");
  const [stateName, setStateName] = useState("Maharashtra");
  const [district, setDistrict] = useState("Nashik");
  const [village, setVillage] = useState("");
  const [crops, setCrops] = useState("Red Onion, Tomato");
  const [farmSize, setFarmSize] = useState("5 Acres");
  const [error, setError] = useState("");
  const [errorType, setErrorType] = useState<ErrorType>(null);
  const [success, setSuccess] = useState("");
  const [pendingConfirmationEmail, setPendingConfirmationEmail] = useState<string | null>(null);
  const [lastSubmittedEmail, setLastSubmittedEmail] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = fullName.trim();
    const trimmedEmail = email.toLowerCase().trim();
    const trimmedDistrict = district.trim();

    if (cooldownSeconds > 0 && lastSubmittedEmail === trimmedEmail) {
      setErrorType("rate_limit");
      setError(
        `Please wait ${cooldownSeconds}s before submitting signup again for ${trimmedEmail}.`
      );
      return;
    }

    setError("");
    setErrorType(null);
    setSuccess("");

    if (!trimmedName || !trimmedEmail || !password || !trimmedDistrict) {
      setErrorType("validation");
      setError("Please fill in all required fields (marked with *).");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setErrorType("validation");
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setErrorType("validation");
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorType("validation");
      setError("Passwords do not match.");
      return;
    }

    if (mobile.trim() && !/^[\d\s\-\+\(\)]{10,}$/.test(mobile.trim())) {
      setErrorType("validation");
      setError("Please enter a valid mobile number (at least 10 digits).");
      return;
    }

    setIsSubmitting(true);
    setLastSubmittedEmail(trimmedEmail);

    try {
      const result = await signup({
        full_name: trimmedName,
        email: trimmedEmail,
        password,
        mobile: mobile.trim(),
        state: stateName,
        district: trimmedDistrict,
        village: village.trim(),
        preferred_language: "HI",
        crops: crops.trim(),
        farm_size: farmSize.trim(),
      });

      if (result.requiresEmailConfirmation) {
        setPendingConfirmationEmail(trimmedEmail);
        setCooldownSeconds(60);
        setSuccess(
          result.message ||
            "Account created! Please check your email inbox to confirm your account before logging in."
        );
        setIsSubmitting(false);
      } else {
        setSuccess("Account created successfully! Redirecting to dashboard...");
        setTimeout(() => {
          router.push("/");
          router.refresh();
        }, 1200);
      }
    } catch (err: unknown) {
      const apiErr = err instanceof AuthApiError ? err : null;
      const rawMessage = err instanceof Error ? err.message : "";
      const lower = rawMessage.toLowerCase();

      if (
        apiErr?.code === "rate_limit" ||
        lower.includes("rate limit") ||
        lower.includes("too many")
      ) {
        setErrorType("rate_limit");
        setCooldownSeconds(apiErr?.retryAfterSeconds || 60);
        setError(
          rawMessage ||
            "Email confirmation rate limit exceeded. Please wait before retrying."
        );
      } else if (
        apiErr?.code === "duplicate_email" ||
        lower.includes("already exists") ||
        lower.includes("already registered")
      ) {
        setErrorType("duplicate_email");
        setError(
          rawMessage ||
            "An account with this email already exists. Please log in, or resend confirmation if unverified."
        );
      } else if (lower.includes("network") || lower.includes("failed to fetch")) {
        setErrorType("generic");
        setError("Network error. Please check your connection and try again.");
      } else {
        setErrorType("generic");
        setError(rawMessage || "Failed to create account. Please try again.");
      }
      setIsSubmitting(false);
    }
  };

  const handleResend = async (targetEmail: string) => {
    if (isResending || cooldownSeconds > 0) return;
    const cleanEmail = targetEmail.toLowerCase().trim();
    if (!cleanEmail) return;

    setIsResending(true);
    setError("");
    setErrorType(null);

    try {
      const res = await resendConfirmation(cleanEmail);
      setSuccess(res.message);
      setCooldownSeconds(res.retryAfterSeconds || 60);
    } catch (err: unknown) {
      const apiErr = err instanceof AuthApiError ? err : null;
      const msg = err instanceof Error ? err.message : "Failed to resend confirmation email.";
      if (apiErr?.code === "rate_limit" || msg.toLowerCase().includes("rate limit")) {
        setErrorType("rate_limit");
        setCooldownSeconds(apiErr?.retryAfterSeconds || 60);
      } else {
        setErrorType("generic");
      }
      setError(msg);
    } finally {
      setIsResending(false);
    }
  };

  const passwordStrength =
    password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;

  const isLockedSameEmail =
    cooldownSeconds > 0 && lastSubmittedEmail === email.toLowerCase().trim();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4 md:p-6 my-4">
      <div className="w-full max-w-lg bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden p-6 md:p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Sprout className="w-7 h-7 text-slate-950 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-heading">
            Create Farmer Account
          </h1>
          <p className="text-xs text-slate-400">
            Join KisanMarket AI • किसान पंजीकरण
          </p>
        </div>

        {error && (
          <div
            className={`p-3 rounded-xl text-xs space-y-2 border ${
              errorType === "rate_limit"
                ? "bg-amber-950/60 border-amber-700 text-amber-200"
                : "bg-red-950/60 border-red-800 text-red-300"
            }`}
          >
            <div className="flex items-start gap-2">
              {errorType === "rate_limit" ? (
                <Clock className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
              )}
              <div className="space-y-1 flex-1">
                <p>{error}</p>
                {errorType === "rate_limit" && cooldownSeconds > 0 && (
                  <p className="text-[11px] text-amber-300/90 font-semibold">
                    Retry available in {cooldownSeconds}s
                  </p>
                )}
              </div>
            </div>

            {errorType === "duplicate_email" && email.trim() && (
              <div className="flex flex-wrap items-center gap-2 pt-1 pl-6">
                <Link
                  href="/login"
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px]"
                >
                  Go to Log In
                </Link>
                <button
                  type="button"
                  disabled={isResending || cooldownSeconds > 0}
                  onClick={() => handleResend(email)}
                  className="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold text-[11px] disabled:opacity-50"
                >
                  {isResending
                    ? "Sending..."
                    : cooldownSeconds > 0
                    ? `Resend in ${cooldownSeconds}s`
                    : "Unverified? Resend Confirmation"}
                </button>
              </div>
            )}
          </div>
        )}

        {success && (
          <div className="p-3.5 bg-emerald-950/60 border border-emerald-800 rounded-xl text-emerald-300 text-xs space-y-2.5">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
              <span>{success}</span>
            </div>

            {pendingConfirmationEmail && (
              <div className="flex flex-wrap items-center gap-2 pl-6">
                <button
                  type="button"
                  disabled={isResending || cooldownSeconds > 0}
                  onClick={() => handleResend(pendingConfirmationEmail)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-semibold text-[11px] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isResending ? "animate-spin" : ""}`} />
                  <span>
                    {isResending
                      ? "Sending..."
                      : cooldownSeconds > 0
                      ? `Resend Confirmation (${cooldownSeconds}s)`
                      : "Resend Confirmation Email"}
                  </span>
                </button>
                <Link
                  href="/login"
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-semibold text-[11px]"
                >
                  Already Confirmed? Log In
                </Link>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Full Name / पूरा नाम *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Nitesh Vishwakarma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Email Address / ईमेल *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="name@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Password / पासवर्ड *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 pl-9 pr-10 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="mt-1.5 h-1 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    passwordStrength === 0
                      ? "w-0"
                      : passwordStrength === 1
                      ? "w-1/3 bg-red-500"
                      : passwordStrength === 2
                      ? "w-2/3 bg-amber-500"
                      : "w-full bg-emerald-500"
                  }`}
                />
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">
                {passwordStrength === 0
                  ? "Enter password"
                  : passwordStrength === 1
                  ? "Weak - at least 6 characters"
                  : passwordStrength === 2
                  ? "Medium"
                  : "Strong"}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Confirm Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
              {confirmPassword && confirmPassword !== password && (
                <p className="text-[10px] text-red-400 mt-1">Passwords do not match</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Mobile Number / मोबाइल नंबर
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  placeholder="+91-9876543210"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                State / राज्य
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed appearance-none"
                >
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Gujarat">Gujarat</option>
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                District / ज़िला *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Nashik, Pune, Nagpur"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Village / गाँव
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. Pimpalgaon"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Crops Grown / मुख्य फसलें
              </label>
              <div className="relative">
                <Wheat className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. Red Onion, Tomato, Potato"
                  value={crops}
                  onChange={(e) => setCrops(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Farm Size / खेत का आकार
              </label>
              <div className="relative">
                <Wheat className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. 5 Acres"
                  value={farmSize}
                  onChange={(e) => setFarmSize(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting || isLockedSameEmail}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-xl transition-all shadow-md shadow-emerald-900/30 flex items-center justify-center gap-2 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : isLockedSameEmail ? (
              <>
                <Clock className="w-4 h-4" />
                <span>Wait {cooldownSeconds}s to retry</span>
              </>
            ) : (
              <>
                <span>Register & Start Selling</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </form>

        <div className="pt-2 text-center border-t border-slate-700/60">
          <p className="text-xs text-slate-400">
            Already have an account?{" "}
            <Link href="/login" className="text-emerald-400 font-semibold hover:underline">
              Log In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
