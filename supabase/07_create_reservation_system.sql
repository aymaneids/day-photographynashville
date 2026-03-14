-- ============================================================
-- Reservation System Tables
-- ============================================================

-- Service cards managed by admin and displayed on /reservation
CREATE TABLE IF NOT EXISTS public.reservation_services (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  title_es      TEXT        NOT NULL DEFAULT '',
  title_en      TEXT        NOT NULL DEFAULT '',
  subtitle_es   TEXT        NOT NULL DEFAULT '',
  subtitle_en   TEXT        NOT NULL DEFAULT '',
  photo_url     TEXT                 DEFAULT '',
  display_order INT         NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ          DEFAULT NOW()
);

-- Single-row settings table storing the admin's WhatsApp number
CREATE TABLE IF NOT EXISTS public.reservation_settings (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  whatsapp_number  TEXT        NOT NULL DEFAULT '',
  updated_at       TIMESTAMPTZ          DEFAULT NOW()
);

-- Seed a default settings row (only if the table is empty)
INSERT INTO public.reservation_settings (whatsapp_number)
SELECT ''
WHERE NOT EXISTS (SELECT 1 FROM public.reservation_settings);

-- ============================================================
-- Row Level Security
-- ============================================================

ALTER TABLE public.reservation_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservation_settings  ENABLE ROW LEVEL SECURITY;

-- reservation_services: anyone can read, only authenticated (admin) can write
CREATE POLICY "Public can read reservation_services"
  ON public.reservation_services FOR SELECT
  TO public USING (true);

CREATE POLICY "Authenticated can insert reservation_services"
  ON public.reservation_services FOR INSERT
  TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated can update reservation_services"
  ON public.reservation_services FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated can delete reservation_services"
  ON public.reservation_services FOR DELETE
  TO authenticated USING (true);

-- reservation_settings: anyone can read, only authenticated (admin) can write
CREATE POLICY "Public can read reservation_settings"
  ON public.reservation_settings FOR SELECT
  TO public USING (true);

CREATE POLICY "Authenticated can insert reservation_settings"
  ON public.reservation_settings FOR INSERT
  TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated can update reservation_settings"
  ON public.reservation_settings FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);
