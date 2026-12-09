"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Sprout, Loader2 } from "lucide-react";
import {
  supabaseAuthService,
  SupabaseUserProfile,
  SignupPayload,
  AuthApiError,
} from "@/lib/services/supabase-auth-service";
import { getSupabaseBrowserClient } from "@/lib/supabase";

interface SignupResponse {
  requiresEmailConfirmation: boolean;
  message?: string;
}

interface AuthContextType {
  user: SupabaseUserProfile | null;
  isLoading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  signup: (data: SignupPayload) => Promise<SignupResponse>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<SupabaseUserProfile>) => Promise<void>;
  forgotPassword: (email: string) => Promise<string>;
  resetPassword: (password: string) => Promise<string>;
  resendConfirmation: (email: string) => Promise<{ message: string; retryAfterSeconds: number }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PUBLIC_ROUTES = ["/login", "/signup", "/reset-password", "/auth/callback"];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SupabaseUserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname() || "/";

  const isPublicRoute = PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  useEffect(() => {
    let active = true;

    const getInitialSession = async () => {
      try {
        const { user: currentUser } = await supabaseAuthService.getCurrentUser();
        if (active) {
          setUser(currentUser);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    getInitialSession();

    const client = getSupabaseBrowserClient();
    const authSubscription = client
      ? client.auth.onAuthStateChange(async (_event, session) => {
          if (!active) return;
          if (session?.user) {
            const { user: profile } = await supabaseAuthService.getCurrentUser();
            if (active && profile) {
              setUser(profile);
            }
          } else {
            setUser(null);
          }
          if (active) {
            setIsLoading(false);
          }
        })
      : null;

    return () => {
      active = false;
      authSubscription?.data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isLoading && !user && !isPublicRoute) {
      router.push("/login");
    }
  }, [isLoading, user, isPublicRoute, router]);

  const login = async (email: string, password: string, rememberMe: boolean = true) => {
    const { success, user: userData, error, code } = await supabaseAuthService.login(
      email,
      password,
      rememberMe
    );
    if (!success) {
      throw new AuthApiError(error || "Login failed", { code });
    }
    if (userData) {
      setUser(userData);
    }
    router.push("/");
    router.refresh();
  };

  const signup = async (data: SignupPayload): Promise<SignupResponse> => {
    const {
      success,
      user: userData,
      error,
      code,
      retryAfterSeconds,
      requiresEmailConfirmation,
      message,
    } = await supabaseAuthService.signup(data);
    if (!success) {
      throw new AuthApiError(error || "Failed to create account", { code, retryAfterSeconds });
    }
    if (!requiresEmailConfirmation && userData) {
      setUser(userData);
    }
    return {
      requiresEmailConfirmation: Boolean(requiresEmailConfirmation),
      message,
    };
  };

  const logout = async () => {
    const { success, error } = await supabaseAuthService.logout();
    if (!success) {
      console.error("Logout error:", error);
    }
    setUser(null);
    router.push("/login");
    router.refresh();
  };

  const updateProfile = async (data: Partial<SupabaseUserProfile>) => {
    if (!user) throw new Error("Not authenticated");

    const { success, user: updatedUser, error } = await supabaseAuthService.updateProfile(
      user.user_id,
      data
    );
    if (!success) {
      throw new Error(error || "Failed to update profile");
    }
    if (updatedUser) {
      setUser(updatedUser);
    }
  };

  const forgotPassword = async (email: string): Promise<string> => {
    const { success, message, error } = await supabaseAuthService.forgotPassword(email);
    if (!success) {
      throw new Error(error || "Failed to send recovery email.");
    }
    return message || "Password reset email sent! Please check your inbox.";
  };

  const resetPassword = async (password: string): Promise<string> => {
    const { success, message, error } = await supabaseAuthService.resetPassword(password);
    if (!success) {
      throw new Error(error || "Failed to update password.");
    }
    return message || "Password updated successfully!";
  };

  const resendConfirmation = async (
    email: string
  ): Promise<{ message: string; retryAfterSeconds: number }> => {
    const { success, message, error, code, retryAfterSeconds } =
      await supabaseAuthService.resendConfirmation(email);
    if (!success) {
      throw new AuthApiError(error || "Failed to resend confirmation email.", {
        code,
        retryAfterSeconds,
      });
    }
    return {
      message: message || "Confirmation email sent! Please check your inbox.",
      retryAfterSeconds: retryAfterSeconds ?? 60,
    };
  };

  const showProtectedGate = !isPublicRoute && (isLoading || !user);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        signup,
        logout,
        updateProfile,
        forgotPassword,
        resetPassword,
        resendConfirmation,
      }}
    >
      {showProtectedGate ? (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-slate-200 gap-3 p-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Sprout className="w-7 h-7 text-slate-950 stroke-[2.5]" />
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
            <span>{isLoading ? "Verifying farmer session..." : "Redirecting to login..."}</span>
          </div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
