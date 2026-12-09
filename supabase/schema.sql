-- Supabase Database Schema for KisanMarket AI
-- Run this in Supabase SQL Editor (safe and idempotent to run on existing databases)

-- Create farmer_profiles table
CREATE TABLE IF NOT EXISTS public.farmer_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  mobile TEXT DEFAULT '',
  state TEXT DEFAULT 'Maharashtra',
  district TEXT DEFAULT 'Nashik',
  village TEXT DEFAULT '',
  preferred_language TEXT DEFAULT 'HI',
  crops TEXT DEFAULT 'Red Onion, Tomato',
  farm_size TEXT DEFAULT '5 Acres',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_farmer_profiles_user_id ON public.farmer_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_farmer_profiles_email ON public.farmer_profiles(email);

-- Enable Row Level Security (RLS)
ALTER TABLE public.farmer_profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies (idempotent)
DROP POLICY IF EXISTS "Users can view own profile" ON public.farmer_profiles;
CREATE POLICY "Users can view own profile" ON public.farmer_profiles
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.farmer_profiles;
CREATE POLICY "Users can insert own profile" ON public.farmer_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.farmer_profiles;
CREATE POLICY "Users can update own profile" ON public.farmer_profiles
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own profile" ON public.farmer_profiles;
CREATE POLICY "Users can delete own profile" ON public.farmer_profiles
  FOR DELETE USING (auth.uid() = user_id);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Trigger to automatically update updated_at on profile changes
DROP TRIGGER IF EXISTS trigger_farmer_profiles_updated_at ON public.farmer_profiles;
CREATE TRIGGER trigger_farmer_profiles_updated_at
  BEFORE UPDATE ON public.farmer_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Function to automatically create farmer profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.farmer_profiles (
    user_id,
    full_name,
    email,
    mobile,
    state,
    district,
    village,
    preferred_language,
    crops,
    farm_size
  ) VALUES (
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'mobile', ''),
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'state', ''), 'Maharashtra'),
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'district', ''), 'Nashik'),
    COALESCE(NEW.raw_user_meta_data->>'village', ''),
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'preferred_language', ''), 'HI'),
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'crops', ''), 'Red Onion, Tomato'),
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'farm_size', ''), '5 Acres')
  )
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger to automatically create profile on new user signup
DROP TRIGGER IF EXISTS trigger_handle_new_user ON auth.users;
CREATE TRIGGER trigger_handle_new_user
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Grant permissions (trigger functions should not be RPC-callable by anon/authenticated)
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_updated_at() FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON public.farmer_profiles TO authenticated;
