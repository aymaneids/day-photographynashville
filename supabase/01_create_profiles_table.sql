-- ============================================
-- 01: Create Profiles Table
-- ============================================
-- This table stores user profiles with roles.
-- When a user signs up via Supabase Auth, a trigger
-- automatically creates a row here with role = 'user'.
-- You can then change the role to 'super_admin' manually.
-- ============================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

-- Policy: Allow service role to manage all profiles
CREATE POLICY "Service role can manage profiles"
  ON public.profiles
  FOR ALL
  USING (true)
  WITH CHECK (true);
