import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { isValidSupabaseConfig } from '@/lib/supabase';

export function getSupabaseServerEnv(): { url: string; anonKey: string } | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '').trim();
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '').trim();

  if (!isValidSupabaseConfig(url, anonKey)) {
    return null;
  }
  return { url, anonKey };
}

export function isSupabaseServerConfigured(): boolean {
  return getSupabaseServerEnv() !== null;
}

export async function createSupabaseServerClient(opts?: { sessionOnly?: boolean }) {
  const env = getSupabaseServerEnv();
  if (!env) {
    throw new Error(
      'Supabase is not configured. Please set valid NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables.'
    );
  }

  const cookieStore = await cookies();

  return createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            if (opts?.sessionOnly && options && (options.maxAge ?? 0) > 0) {
              const sessionOpts = { ...options };
              delete sessionOpts.maxAge;
              delete sessionOpts.expires;
              cookieStore.set(name, value, sessionOpts);
            } else {
              cookieStore.set(name, value, options);
            }
          });
        } catch {
          // The `setAll` method was called from a Server Component.
          // This can be ignored if you have middleware refreshing user sessions.
        }
      },
    },
  });
}
