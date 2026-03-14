-- ============================================
-- 02: Create Profiles Trigger
-- ============================================
-- This trigger automatically creates a profile row
-- whenever a new user signs up in Supabase Auth.
-- The profile defaults to role = 'user'.
-- To grant admin access, manually change role to 'super_admin'
-- in the profiles table.
-- ============================================

-- Create the trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (NEW.id, NEW.email, 'user');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
