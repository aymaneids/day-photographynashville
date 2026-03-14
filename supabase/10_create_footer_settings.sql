-- Create the footer_settings table
CREATE TABLE IF NOT EXISTS public.footer_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone text,
  email text,
  location_en text,
  location_es text,
  serving_en text,
  serving_es text,
  instagram_url text,
  facebook_url text,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.footer_settings ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to allow safe re-running
DROP POLICY IF EXISTS "Allow public read access to footer_settings" ON public.footer_settings;
DROP POLICY IF EXISTS "Allow authenticated users to modify footer_settings" ON public.footer_settings;
DROP POLICY IF EXISTS "Authenticated can insert footer_settings" ON public.footer_settings;
DROP POLICY IF EXISTS "Authenticated can update footer_settings" ON public.footer_settings;
DROP POLICY IF EXISTS "Authenticated can delete footer_settings" ON public.footer_settings;
DROP POLICY IF EXISTS "Public can read footer_settings" ON public.footer_settings;
DROP POLICY IF EXISTS "Authenticated can manage footer_settings" ON public.footer_settings;

-- Allow public read access
CREATE POLICY "Public can read footer_settings"
  ON public.footer_settings
  FOR SELECT
  TO public
  USING (true);

-- Allow authenticated admin users to modify
CREATE POLICY "Authenticated can manage footer_settings"
  ON public.footer_settings FOR ALL
  TO authenticated USING (true) WITH CHECK (true);

-- Insert default row if none exists
INSERT INTO public.footer_settings (
  phone,
  email,
  location_en,
  location_es,
  serving_en,
  serving_es,
  instagram_url,
  facebook_url
)
SELECT 
  '(920) 323-1114',
  'contacto@daylisvelazquez.com',
  'Based in Nashville, TN',
  'Basado en Nashville, TN',
  'Serving Nashville and surrounding areas',
  'Sirviendo a Nashville y alrededores',
  'https://instagram.com/day_photographynashville',
  'https://facebook.com'
WHERE NOT EXISTS (SELECT 1 FROM public.footer_settings);
