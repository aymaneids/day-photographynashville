-- ============================================================
-- Seed: Reservation Services
-- ============================================================
-- Inserts the 7 default service cards with Spanish & English content.
-- Run this AFTER 07_create_reservation_system.sql

INSERT INTO public.reservation_services
  (title_es, title_en, subtitle_es, subtitle_en, display_order)
VALUES
  (
    'Branding / Sesión de Negocios',
    'Branding / Business Session',
    'Sesión personalizada para emprendedores, profesionales y marcas que desean proyectar una imagen profesional y auténtica para su website, redes sociales o material de marketing.',
    'Personalized session for entrepreneurs, professionals, and brands looking to project a professional and authentic image for their website, social media, or marketing materials.',
    0
  ),
  (
    'Sesión Familiar',
    'Family Session',
    'Una sesión relajada y natural diseñada para capturar momentos genuinos entre los miembros de la familia y crear recuerdos que podrán conservar para siempre.',
    'A relaxed and natural session designed to capture genuine moments between family members and create memories they will treasure forever.',
    1
  ),
  (
    'Sesión Infantil',
    'Children''s Session',
    'Retratos divertidos y creativos que capturan la personalidad, la alegría y la inocencia de los más pequeños.',
    'Fun and creative portraits that capture the personality, joy, and innocence of the little ones.',
    2
  ),
  (
    'Sesión de Quinceañera',
    'Quinceañera Session',
    'Una experiencia elegante y especial para celebrar uno de los momentos más importantes en la vida de una joven, con retratos artísticos y llenos de estilo.',
    'An elegant and special experience to celebrate one of the most important milestones in a young woman''s life, with artistic and stylish portraits.',
    3
  ),
  (
    'Sesión de Maternidad',
    'Maternity Session',
    'Una sesión delicada y emocional que celebra la belleza de la maternidad y la conexión única entre mamá y su bebé antes de su llegada.',
    'A delicate and emotional session celebrating the beauty of motherhood and the unique bond between mom and her baby before their arrival.',
    4
  ),
  (
    'Sesión de Cumpleaños',
    'Birthday Session',
    'Una sesión divertida y festiva para celebrar cumpleaños con retratos creativos y momentos llenos de alegría.',
    'A fun and festive session to celebrate birthdays with creative portraits and moments full of joy.',
    5
  ),
  (
    'Mini Sesiones de Temporada',
    'Seasonal Mini Sessions',
    'Sesiones especiales disponibles por tiempo limitado durante temporadas como otoño, Navidad o primavera. Perfectas para retratos rápidos con escenarios temáticos.',
    'Special sessions available for a limited time during seasons like fall, Christmas, or spring. Perfect for quick portraits with themed settings.',
    6
  );
