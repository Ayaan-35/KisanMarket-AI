import { getSupabaseBrowserClient, FarmerProfile } from "@/lib/supabase";

export interface SupabaseUserProfile extends FarmerProfile {}

export interface SignupPayload {
  email: string;
  password: string;
  full_name: string;
  mobile?: string;
  state?: string;
  district?: string;
  village?: string;
  preferred_language?: string;
  crops?: string;
  farm_size?: string;
}

export interface SignupResult {
  success: boolean;
  user: SupabaseUserProfile | null;
  error: string | null;
  code?: string;
  retryAfterSeconds?: number;
  requiresEmailConfirmation?: boolean;
  message?: string;
}

export class AuthApiError extends Error {
  code?: string;
  status?: number;
  retryAfterSeconds?: number;

  constructor(message: string, opts?: { code?: string; status?: number; retryAfterSeconds?: number }) {
    super(message);
    this.name = "AuthApiError";
    this.code = opts?.code;
    this.status = opts?.status;
    this.retryAfterSeconds = opts?.retryAfterSeconds;
  }
}

const isDev = process.env.NODE_ENV === "development";

function sanitizeForLog(body: unknown): unknown {
  if (!body || typeof body !== "object") return body;
  const clone = { ...(body as Record<string, unknown>) };
  for (const key of Object.keys(clone)) {
    const lower = key.toLowerCase();
    if (lower.includes("password") || lower.includes("token") || lower.includes("secret") || lower.includes("key")) {
      clone[key] = "[REDACTED]";
    }
  }
  return clone;
}

async function postAuthApi<T>(url: string, method: "GET" | "POST" | "PUT", body?: unknown): Promise<T> {
  if (isDev) {
    console.debug("[Auth Debug] Request:", {
      url,
      method,
      payload: sanitizeForLog(body),
    });
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      cache: "no-store",
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch (networkErr: unknown) {
    if (isDev) {
      console.error("[Auth Debug] Network Exception:", {
        url,
        method,
        error: networkErr instanceof Error ? networkErr.message : String(networkErr),
      });
    }
    throw new AuthApiError(
      "Unable to connect to the server. Please check your internet connection and try again.",
      { code: "network_error" }
    );
  }

  let data: any = null;
  try {
    data = await response.json();
  } catch {
    if (isDev) {
      console.error("[Auth Debug] Non-JSON Response:", { url, method, status: response.status });
    }
    throw new AuthApiError(`Server returned an invalid response (HTTP ${response.status}).`, {
      status: response.status,
      code: "invalid_response",
    });
  }

  if (isDev) {
    console.debug("[Auth Debug] Response:", {
      url,
      method,
      status: response.status,
      body: sanitizeForLog(data),
    });
  }

  if (!response.ok || data?.success === false) {
    throw new AuthApiError(
      data?.error || data?.detail || data?.message || `Request failed (HTTP ${response.status})`,
      {
        code: data?.code,
        status: response.status,
        retryAfterSeconds: data?.retryAfterSeconds,
      }
    );
  }

  return data as T;
}

export const supabaseAuthService = {
  async signup(data: SignupPayload): Promise<SignupResult> {
    try {
      const result = await postAuthApi<{
        success: boolean;
        user: SupabaseUserProfile | null;
        requiresEmailConfirmation?: boolean;
        message?: string;
      }>("/api/auth/supabase/signup", "POST", data);

      if (!result.requiresEmailConfirmation) {
        const client = getSupabaseBrowserClient();
        if (client) {
          await client.auth.getSession().catch(() => null);
        }
      }

      return {
        success: true,
        user: result.user || null,
        error: null,
        requiresEmailConfirmation: Boolean(result.requiresEmailConfirmation),
        message: result.message,
      };
    } catch (err: unknown) {
      if (err instanceof AuthApiError) {
        return {
          success: false,
          user: null,
          error: err.message,
          code: err.code,
          retryAfterSeconds: err.retryAfterSeconds,
        };
      }
      const message = err instanceof Error ? err.message : "Registration failed. Please try again.";
      return { success: false, user: null, error: message };
    }
  },

  async login(
    email: string,
    password: string,
    rememberMe: boolean = true
  ): Promise<{ success: boolean; user: SupabaseUserProfile | null; error: string | null; code?: string }> {
    try {
      const result = await postAuthApi<{ success: boolean; user: SupabaseUserProfile | null }>(
        "/api/auth/supabase/login",
        "POST",
        { email, password, rememberMe }
      );

      const client = getSupabaseBrowserClient();
      if (client) {
        await client.auth.getSession().catch(() => null);
      }

      return {
        success: true,
        user: result.user || null,
        error: null,
      };
    } catch (err: unknown) {
      if (err instanceof AuthApiError) {
        return { success: false, user: null, error: err.message, code: err.code };
      }
      const message = err instanceof Error ? err.message : "Login failed. Please try again.";
      return { success: false, user: null, error: message };
    }
  },

  async resendConfirmation(
    email: string
  ): Promise<{ success: boolean; message?: string; error: string | null; code?: string; retryAfterSeconds?: number }> {
    try {
      const result = await postAuthApi<{ success: boolean; message?: string; retryAfterSeconds?: number }>(
        "/api/auth/supabase/resend-confirmation",
        "POST",
        { email }
      );
      return {
        success: true,
        message: result.message,
        retryAfterSeconds: result.retryAfterSeconds ?? 60,
        error: null,
      };
    } catch (err: unknown) {
      if (err instanceof AuthApiError) {
        return {
          success: false,
          error: err.message,
          code: err.code,
          retryAfterSeconds: err.retryAfterSeconds,
        };
      }
      const message = err instanceof Error ? err.message : "Failed to resend confirmation email.";
      return { success: false, error: message };
    }
  },

  async forgotPassword(email: string): Promise<{ success: boolean; message?: string; error: string | null }> {
    try {
      const result = await postAuthApi<{ success: boolean; message?: string }>(
        "/api/auth/supabase/forgot-password",
        "POST",
        { email }
      );
      return { success: true, message: result.message, error: null };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to send password reset email.";
      return { success: false, error: message };
    }
  },

  async resetPassword(password: string): Promise<{ success: boolean; message?: string; error: string | null }> {
    try {
      const result = await postAuthApi<{ success: boolean; message?: string }>(
        "/api/auth/supabase/reset-password",
        "POST",
        { password }
      );
      return { success: true, message: result.message, error: null };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update password.";
      return { success: false, error: message };
    }
  },

  async getCurrentUser(): Promise<{ user: SupabaseUserProfile | null; error: string | null }> {
    try {
      const result = await postAuthApi<{ success: boolean; user: SupabaseUserProfile | null }>(
        "/api/auth/supabase/me",
        "GET"
      );
      return { user: result.user || null, error: null };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to get current user";
      return { user: null, error: message };
    }
  },

  async updateProfile(
    _userId: string,
    data: Partial<SupabaseUserProfile>
  ): Promise<{ success: boolean; user: SupabaseUserProfile | null; error: string | null }> {
    try {
      const result = await postAuthApi<{ success: boolean; user: SupabaseUserProfile | null }>(
        "/api/auth/supabase/profile",
        "PUT",
        data
      );
      return { success: true, user: result.user || null, error: null };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update profile";
      return { success: false, user: null, error: message };
    }
  },

  async logout(): Promise<{ success: boolean; error: string | null }> {
    try {
      await postAuthApi<{ success: boolean }>("/api/auth/supabase/logout", "POST");
      const client = getSupabaseBrowserClient();
      if (client) {
        await client.auth.signOut().catch(() => null);
      }
      return { success: true, error: null };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Logout failed";
      return { success: false, error: message };
    }
  },
};
