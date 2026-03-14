-- ============================================
-- 04: Add English Fields to Hero Content
-- ============================================

-- Add English columns to hero_content
ALTER TABLE public.hero_content 
ADD COLUMN IF NOT EXISTS subtitle_en TEXT NOT NULL DEFAULT 'Photographer in Nashville TN',
ADD COLUMN IF NOT EXISTS title_en TEXT NOT NULL DEFAULT 'Telling your story through my lens',
ADD COLUMN IF NOT EXISTS description_en TEXT NOT NULL DEFAULT 'Authentic connections, organic moments, and a timeless approach to photography.',
ADD COLUMN IF NOT EXISTS button1_text_en TEXT NOT NULL DEFAULT 'View Portfolio',
ADD COLUMN IF NOT EXISTS button2_text_en TEXT NOT NULL DEFAULT 'Inquire Services';

-- Now update the existing row to ensure the defaults are populated appropriately
-- (If there was already a row, it'd get the defaults, but good to ensure everything is clean)
UPDATE public.hero_content SET updated_at = now() WHERE id IS NOT NULL;
