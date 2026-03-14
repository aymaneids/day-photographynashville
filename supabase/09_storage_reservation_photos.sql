-- ============================================================
-- Create Storage Bucket and RLS Policies for reservation-photos
-- ============================================================

-- 1. Create the bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('reservation-photos', 'reservation-photos', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Create a policy to allow anyone to read files
CREATE POLICY "Public Access reservation-photos"
ON storage.objects FOR SELECT
USING ( bucket_id = 'reservation-photos' );

-- 3. Create a policy to allow authenticated users to upload files
CREATE POLICY "Authenticated users can upload reservation-photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'reservation-photos' );

-- 4. Create a policy to allow authenticated users to update their files
CREATE POLICY "Authenticated users can update reservation-photos"
ON storage.objects FOR UPDATE
TO authenticated
USING ( bucket_id = 'reservation-photos' );

-- 5. Create a policy to allow authenticated users to delete files
CREATE POLICY "Authenticated users can delete reservation-photos"
ON storage.objects FOR DELETE
TO authenticated
USING ( bucket_id = 'reservation-photos' );
