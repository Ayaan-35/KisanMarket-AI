import { apiFetch } from "@/lib/api";

export interface UserProfile {
  user_id: number;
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
  }): Promise<{ success: boolean; token: string; user: UserProfile }> {
    return apiFetch("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async login(data: { email: string; password: string }): Promise<{ success: boolean; token: string; user: UserProfile }> {
    return apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async getMe(): Promise<{ user: UserProfile }> {
    return apiFetch("/api/auth/me");
  },

  async updateProfile(data: Partial<UserProfile>): Promise<{ success: boolean; user: UserProfile }> {
    return apiFetch("/api/user/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async logout(): Promise<{ success: boolean }> {
    try {
      return await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      return { success: true };
    }
  },
};
