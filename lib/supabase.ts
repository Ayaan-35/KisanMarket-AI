import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

const PLACEHOLDER_URLS = ['your-project-ref.supabase.co', 'placeholder.supabase.co'];
const PLACEHOLDER_KEYS = ['your-anon-key-here', 'your_anon_key'];

export function isValidSupabaseConfig(url?: string, anonKey?: string): boolean {
  if (!url || !anonKey) return false;
  const trimmedUrl = url.trim();
  const trimmedKey = anonKey.trim();
  if (!trimmedUrl || !trimmedKey) return false;
  if (PLACEHOLDER_URLS.some((p) => trimmedUrl.includes(p))) return false;
  if (PLACEHOLDER_KEYS.some((p) => trimmedKey.includes(p))) return false;
  try {
    const parsed = new URL(trimmedUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSupabaseConfigured(): boolean {
  return isValidSupabaseConfig(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!browserClient) {
    browserClient = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!.trim(),
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim()
    );
  }
  return browserClient;
}

export const supabase = getSupabaseBrowserClient();

// Database types
export interface FarmerProfile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  mobile: string;
  state: string;
  district: string;
  village: string;
  preferred_language: string;
  crops: string;
  farm_size: string;
  created_at: string;
  updated_at: string;
}

export interface AuthUser {
  id: string;
  email: string;
  user_metadata?: {
    full_name?: string;
  };
}
