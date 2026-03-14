-- Create about_us_content table
-- This table stores content for the "About Us" section (homepage) and the "About Us" page

CREATE TABLE IF NOT EXISTS public.about_us_content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Homepage section texts
    home_subtitle text NOT NULL,
    home_subtitle_en text NOT NULL,
    home_title text NOT NULL,
    home_title_en text NOT NULL,
    home_description_1 text NOT NULL,
    home_description_1_en text NOT NULL,
    home_description_2 text NOT NULL,
    home_description_2_en text NOT NULL,
    home_button_text text NOT NULL,
    home_button_text_en text NOT NULL,
    
    -- About page texts
    page_subtitle text NOT NULL,
    page_subtitle_en text NOT NULL,
    page_title text NOT NULL,
    page_title_en text NOT NULL,
    page_description_1 text NOT NULL,
    page_description_1_en text NOT NULL,
    page_description_2 text NOT NULL,
    page_description_2_en text NOT NULL,
    page_description_3 text NOT NULL,
    page_description_3_en text NOT NULL,
    
    -- Shared Image
    image_url text NOT NULL,
    image_position_x integer NOT NULL DEFAULT 50,
    image_position_y integer NOT NULL DEFAULT 50,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.about_us_content ENABLE ROW LEVEL SECURITY;

-- Policies
-- Anyone can read the content
CREATE POLICY "Public profiles are viewable by everyone."
    ON public.about_us_content FOR SELECT
    USING ( true );

-- Only authenticated users can insert/update
CREATE POLICY "Users can insert their own content."
    ON public.about_us_content FOR INSERT
    WITH CHECK ( auth.role() = 'authenticated' );

CREATE POLICY "Users can update own content."
    ON public.about_us_content FOR UPDATE
    USING ( auth.role() = 'authenticated' );

-- Insert initial content
INSERT INTO public.about_us_content (
    home_subtitle, home_subtitle_en,
    home_title, home_title_en,
    home_description_1, home_description_1_en,
    home_description_2, home_description_2_en,
    home_button_text, home_button_text_en,
    
    page_subtitle, page_subtitle_en,
    page_title, page_title_en,
    page_description_1, page_description_1_en,
    page_description_2, page_description_2_en,
    page_description_3, page_description_3_en,
    
    image_url, image_position_x, image_position_y
) VALUES (
    -- Homepage texts
    'Acerca de Mí', 'About Me',
    'Hola, soy Daylis Velazquez', 'Hello, I''m Daylis Velazquez',
    'Soy fotógrafa profesional basada en Nashville, TN dedicada a capturar momentos auténticos y crear imágenes atemporales. Contando tu historia a través de mi lente, mi enfoque se centra en construir conexiones genuinas y documentar momentos reales y sin guion.',
    'I am a professional photographer based in Nashville, TN dedicated to capturing authentic moments and creating timeless images. Telling your story through my lens, my approach focuses on building genuine connections and documenting real, unscripted moments.',
    'Ubicada en Nashville, ofrezco mis servicios fotográficos tanto a nivel local como en las áreas circundantes.',
    'Located in Nashville, I offer my photography services locally and in surrounding areas.',
    'Conoce Más Sobre Mí', 'Learn More About Me',
    
    -- About page texts
    'Acerca de Mí', 'About Me',
    'Hola, soy Daylis', 'Hello, I''m Daylis',
    'Soy una fotógrafa profesional afincada en Nashville, especializándome en retratos y eventos especiales. Mi pasión es contar tu historia a través de mi lente, capturando esos momentos auténticos que perduran para siempre.',
    'I am a professional photographer based in Nashville, specializing in portraits and special events. My passion is telling your story through my lens, capturing those authentic moments that last forever.',
    'Mi enfoque hacia la fotografía se centra en crear un ambiente relajado y cómodo donde puedan brillar conexiones genuinas. Creo que las fotografías más hermosas provienen de momentos y emociones reales, no de poses forzadas.',
    'My approach to photography is focused on creating a relaxed and comfortable environment where genuine connections can shine. I believe the most beautiful photographs come from real moments and emotions, not forced poses.',
    'Cuando no estoy detrás de la cámara, me encanta explorar la belleza de Nashville, pasar tiempo con mis seres queridos y planear nuevos proyectos creativos.',
    'When I am not behind the camera, I love exploring the beauty of Nashville, spending time with loved ones, and planning new creative projects.',
    
    -- Shared image
    'https://i.ibb.co/5x6GdSM4/625463649-18393157912180829-8553101769552010216-n.jpg', 50, 50
);
