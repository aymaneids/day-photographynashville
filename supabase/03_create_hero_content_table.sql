-- ============================================
-- 03: Create Hero Content Table
-- ============================================
-- Stores the hero section content (title, subtitle,
-- description, image URL, and image position).
-- Only one row is expected (the active hero content).
-- ============================================

CREATE TABLE IF NOT EXISTS public.hero_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subtitle TEXT NOT NULL DEFAULT 'Fotógrafa en Nashville TN',
  title TEXT NOT NULL DEFAULT 'Contando tu historia a través de mi lente',
  description TEXT NOT NULL DEFAULT 'Conexiones auténticas, momentos orgánicos y un enfoque atemporal de la fotografía.',
  image_url TEXT NOT NULL DEFAULT 'https://i.ibb.co/rRxQFc85/489893005-18355893649180829-6023235195354376214-n.jpg',
  image_position_x INTEGER NOT NULL DEFAULT 50,
  image_position_y INTEGER NOT NULL DEFAULT 50,
  button1_text TEXT NOT NULL DEFAULT 'Ver Portafolio',
  button1_link TEXT NOT NULL DEFAULT '/portfolio',
  button2_text TEXT NOT NULL DEFAULT 'Consultar Servicios',
  button2_link TEXT NOT NULL DEFAULT '/contact',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.hero_content ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read hero content (public website)
CREATE POLICY "Anyone can read hero content"
  ON public.hero_content
  FOR SELECT
  USING (true);

-- Policy: Authenticated users can update hero content
CREATE POLICY "Authenticated users can update hero content"
  ON public.hero_content
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Policy: Authenticated users can insert hero content
CREATE POLICY "Authenticated users can insert hero content"
  ON public.hero_content
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Insert default row
INSERT INTO public.hero_content (
  subtitle, title, description, image_url,
  image_position_x, image_position_y,
  button1_text, button1_link, button2_text, button2_link
) VALUES (
  'Fotógrafa en Nashville TN',
  'Contando tu historia a través de mi lente',
  'Conexiones auténticas, momentos orgánicos y un enfoque atemporal de la fotografía.',
  'https://i.ibb.co/rRxQFc85/489893005-18355893649180829-6023235195354376214-n.jpg',
  50, 50,
  'Ver Portafolio', '/portfolio',
  'Consultar Servicios', '/contact'
);
