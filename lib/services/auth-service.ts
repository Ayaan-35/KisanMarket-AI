import { apiFetch } from "@/lib/api";

export interface UserProfile {
  id: string;
  user_id: string;
  email: string;
  token?: string;
  full_name: string;
  mobile: string;
  state: string;
  district: string;
  village: string;
  preferred_language: string;
  crops: string;
  farm_size: string;
}

export const authService = {
  async signup(data: {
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
  }): Promise<{ success: boolean; user: UserProfile }> {
    const response = await apiFetch("/api/auth/supabase/signup", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return {
      success: response.success,
      user: {
        id: response.user.id,
        user_id: response.user.id,
        email: response.user.email,
        full_name: response.user.full_name,
        mobile: response.user.mobile,
        state: response.user.state,
        district: response.user.district,
        village: response.user.village,
        preferred_language: response.user.preferred_language,
        crops: response.user.crops,
        farm_size: response.user.farm_size,
      },
    };
  },

  async login(data: { email: string; password: string }): Promise<{ success: boolean; token: string; user: UserProfile }> {
    const response = await apiFetch("/api/auth/supabase/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return {
      success: response.success,
      token: "supabase-session",
      user: {
        id: response.user.id,
        user_id: response.user.id,
        email: response.user.email,
        full_name: response.user.full_name,
        mobile: response.user.mobile,
        state: response.user.state,
        district: response.user.district,
        village: response.user.village,
        preferred_language: response.user.preferred_language,
        crops: response.user.crops,
        farm_size: response.user.farm_size,
      },
    };
  },

  async getMe(): Promise<{ user: UserProfile }> {
    const response = await apiFetch("/api/auth/supabase/me");
    return {
      user: {
        id: response.user.id,
        user_id: response.user.id,
        email: response.user.email,
        full_name: response.user.full_name,
        mobile: response.user.mobile,
        state: response.user.state,
        district: response.user.district,
        village: response.user.village,
        preferred_language: response.user.preferred_language,
        crops: response.user.crops,
        farm_size: response.user.farm_size,
      },
    };
  },

  async updateProfile(data: Partial<UserProfile>): Promise<{ success: boolean; user: UserProfile }> {
    const response = await apiFetch("/api/auth/supabase/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
    return {
      success: response.success,
      user: {
        id: response.user.id,
        user_id: response.user.id,
        email: response.user.email,
        full_name: response.user.full_name,
        mobile: response.user.mobile,
        state: response.user.state,
        district: response.user.district,
        village: response.user.village,
        preferred_language: response.user.preferred_language,
        crops: response.user.crops,
        farm_size: response.user.farm_size,
      },
    };
  },

  async logout(): Promise<{ success: boolean }> {
    try {
      return await apiFetch("/api/auth/supabase/logout", { method: "POST" });
    } catch {
      return { success: true };
    }
  },
};