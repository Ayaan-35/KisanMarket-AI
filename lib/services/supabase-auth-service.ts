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

async function postAuthApi<T>(url: string, method: "GET" | "POST" | "PUT", body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      cache: "no-store",
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error("Unable to connect to the server. Please check your internet connection and try again.");
  }

  let data: any = null;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Server returned an invalid response (HTTP ${response.status}).`);
  }

  if (!response.ok || data?.success === false) {
    throw new Error(data?.error || data?.detail || data?.message || `Request failed (HTTP ${response.status})`);
  }

  return data as T;
}

export const supabaseAuthService = {
  async signup(data: SignupPayload): Promise<{ success: boolean; user: SupabaseUserProfile | null; error: string | null }> {
    try {
      const result = await postAuthApi<{ success: boolean; user: SupabaseUserProfile | null }>(
        "/api/auth/supabase/signup",
        "POST",
        data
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
      const message = err instanceof Error ? err.message : "Registration failed. Please try again.";
      return { success: false, user: null, error: message };
    }
  },

  async login(
    email: string,
    password: string,
    rememberMe: boolean = true
  ): Promise<{ success: boolean; user: SupabaseUserProfile | null; error: string | null }> {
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
      const message = err instanceof Error ? err.message : "Login failed. Please try again.";
      return { success: false, user: null, error: message };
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
