import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useLanguageStore } from '@/lib/store';
import { CheckCircle, Loader2, X, ChevronLeft, ChevronRight } from 'lucide-react';

type Category = {
  id: string;
  name_es: string;
  name_en: string;
  subtitle_es: string;
  subtitle_en: string;
  sort_order: number;
};

type GalleryItem = {
  id: string;
  public_url: string;
  media_type: string;
  category_id: string | null;
  is_featured: boolean;
};

type PackageType = { 
  name_es: string; name_en: string; 
  hours_es?: string; hours_en?: string; 
  time_es?: string; time_en?: string; 
  price: string; 
  featured: boolean; 
  features_es: string[]; features_en: string[]; 
};

// Static packages per category name_en key
const PACKAGES: Record<string, PackageType[]> = {
  Weddings: [
    { name_es: 'Cobertura Íntima', name_en: 'Intimate Coverage', hours_es: '6 Horas', hours_en: '6 Hours', price: '$2,800', featured: false, features_es: ['6 horas de cobertura', 'Sesión de compromiso', 'Galería en línea'], features_en: ['6 hours of coverage', 'Engagement session', 'Online gallery'] },
    { name_es: 'Cobertura Principal', name_en: 'Main Coverage', hours_es: '8 Horas', hours_en: '8 Hours', price: '$3,600', featured: true, features_es: ['8 horas de cobertura', 'Segundo fotógrafo', 'Galería en línea'], features_en: ['8 hours of coverage', 'Second photographer', 'Online gallery'] },
    { name_es: 'Cobertura Premier', name_en: 'Premier Coverage', hours_es: '10 Horas', hours_en: '10 Hours', price: '$4,500', featured: false, features_es: ['10 horas de cobertura', 'Segundo fotógrafo', 'Álbum de boda'], features_en: ['10 hours of coverage', 'Second photographer', 'Wedding album'] },
  ],
  Families: [
    { name_es: 'Sesión Familiar', name_en: 'Family Session', time_es: '1 Hora', time_en: '1 Hour', price: '$450', featured: false, features_es: ['1 hora', 'Hasta 5 miembros', 'Galería en línea'], features_en: ['1 hour', 'Up to 5 members', 'Online gallery'] },
    { name_es: 'Sesión Extendida', name_en: 'Extended Session', time_es: '1.5 Horas', time_en: '1.5 Hours', price: '$650', featured: true, features_es: ['1.5 horas', 'Grupos extensos', 'Galería en línea'], features_en: ['1.5 hours', 'Large groups', 'Online gallery'] },
    { name_es: 'Mini Sesión', name_en: 'Mini Session', time_es: '30 Minutos', time_en: '30 Minutes', price: '$300', featured: false, features_es: ['30 minutos', 'Hasta 5 miembros', 'Fechas selectas'], features_en: ['30 minutes', 'Up to 5 members', 'Select dates'] },
  ],
  Engagements: [
    { name_es: 'Sesión de Compromiso', name_en: 'Engagement Session', time_es: '1.5 Horas', time_en: '1.5 Hours', price: '$500', featured: true, features_es: ['1.5 horas en locación', '2 cambios de ropa', 'Galería de imágenes de alta resolución'], features_en: ['1.5 hours on location', '2 outfit changes', 'High-resolution image gallery'] },
  ],
  Portraits: [
    { name_es: 'Retrato Básico', name_en: 'Basic Portrait', time_es: '45 Min', time_en: '45 Min', price: '$350', featured: false, features_es: ['45 minutos', '1 locación', '15 imágenes'], features_en: ['45 minutes', '1 location', '15 images'] },
    { name_es: 'Retrato Premium', name_en: 'Premium Portrait', time_es: '2 Horas', time_en: '2 Hours', price: '$550', featured: true, features_es: ['2 horas', 'Varias locaciones', '40 imágenes'], features_en: ['2 hours', 'Multiple locations', '40 images'] },
  ],
};

const SUBTITLES: Record<string, { es: string; en: string }> = {
  Weddings: { es: 'Fotografía de Bodas', en: 'Wedding Photography' },
  Families: { es: 'Fotografía Familiar', en: 'Family Photography' },
  Engagements: { es: 'Sesiones de Compromiso', en: 'Engagement Sessions' },
  Portraits: { es: 'Retratos Personales', en: 'Personal Portraits' },
};

const DESCRIPTIONS: Record<string, { es: string; en: string }> = {
  Weddings: {
    es: 'Fotografía auténtica y atemporal para parejas que valoran los momentos genuinos y la narración emocional.',
    en: 'Authentic and timeless photography for couples who value genuine moments and emotional storytelling.',
  },
  Families: {
    es: 'Capturando las conexiones genuinas, risas y el amor que hacen única a tu familia.',
    en: 'Capturing genuine connections, laughter and the love that makes your family unique.',
  },
  Engagements: {
    es: 'Celebra tu amor con una sesión de compromiso relajada y divertida.',
    en: 'Celebrate your love with a relaxed and fun engagement session.',
  },
  Portraits: {
    es: 'Sesiones individuales diseñadas para resaltar tu personalidad e historia única.',
    en: 'Individual sessions designed to highlight your personality and unique story.',
  },
};

const Portfolio = () => {
  const { language } = useLanguageStore();
  const [searchParams] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex]);

  // Fetch categories + gallery
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const [{ data: cats }, { data: imgs }] = await Promise.all([
        supabase.from('gallery_categories').select('*').order('sort_order', { ascending: true }),
        supabase.from('gallery').select('id, public_url, media_type, category_id, is_featured').order('created_at', { ascending: false }),
      ]);
      if (cats) setCategories(cats);
      if (imgs) setGallery(imgs as GalleryItem[]);
      setLoading(false);
    };
    loadData();
  }, []);

  // Handle ?category= query param
  useEffect(() => {
    const catParam = searchParams.get('category');
    if (catParam) {
      setActiveTab(catParam);
    }
  }, [searchParams, categories]);

  const activeCategory = categories.find((c) => c.id === activeTab);

  const filteredImages = activeTab === 'all'
    ? gallery
    : gallery.filter((g) => g.category_id === activeTab);

  const getTitle = () => {
    if (activeTab === 'all') return language === 'en' ? 'All' : 'Todos';
    if (activeCategory) return language === 'en' ? activeCategory.name_en : activeCategory.name_es;
    return '';
  };

  const getSubtitle = () => {
    if (activeTab === 'all') return language === 'en' ? 'The Portfolio' : 'El Portafolio';
    if (activeCategory) {
      const s = SUBTITLES[activeCategory.name_en];
      if (s) return language === 'en' ? s.en : s.es;
      return language === 'en' ? activeCategory.name_en : activeCategory.name_es;
    }
    return '';
  };

  const getDescription = () => {
    if (activeTab === 'all') {
      return language === 'en'
        ? 'A collection of authentic moments, genuine emotions and beautiful connections.'
        : 'Una colección de momentos auténticos, emociones genuinas y conexiones hermosas.';
    }
    if (activeCategory) {
      // Use DB subtitle first
      const sub = language === 'en' ? activeCategory.subtitle_en : activeCategory.subtitle_es;
      if (sub) return sub;
      // Fallback static descriptions
      const d = DESCRIPTIONS[activeCategory.name_en];
      if (d) return language === 'en' ? d.en : d.es;
    }
    return '';
  };

  const getPackages = () => {
    if (!activeCategory) return [];
    return PACKAGES[activeCategory.name_en] || [];
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex + 1) % filteredImages.length);
    }
  };

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex - 1 + filteredImages.length) % filteredImages.length);
    }
  };

  const closeLightbox = () => setLightboxIndex(null);

  return (
    <div className="pt-24 animate-fade-in bg-white min-h-screen text-charcoal">
      {/* Category Navigation */}
      <div className="bg-white border-b relative z-30 shadow-sm w-full transition-all">
        <div className="container-custom flex flex-wrap justify-center gap-x-8 gap-y-2 py-2">
          {/* All tab */}
          <button
            onClick={() => setActiveTab('all')}
            className={`py-4 text-sm uppercase tracking-widest transition-all ${
              activeTab === 'all'
                ? 'text-black font-bold border-b-2 border-black'
                : 'text-charcoal/60 hover:text-charcoal'
            }`}
          >
            {language === 'en' ? 'All' : 'Todos'}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className={`py-4 text-sm uppercase tracking-widest transition-all ${
                activeTab === cat.id
                  ? 'text-black font-bold border-b-2 border-black'
                  : 'text-charcoal/60 hover:text-charcoal'
              }`}
            >
              {language === 'en' ? cat.name_en : cat.name_es}
            </button>
          ))}
        </div>
      </div>

      {/* Hero */}
      <section className="py-20 bg-offwhite">
        <div className="container-custom text-center max-w-3xl mx-auto">
          <h3 className="text-blush uppercase tracking-wide text-xs font-medium mb-3">
            {getSubtitle()}
          </h3>
          <h1 className="font-serif text-4xl md:text-5xl font-medium mb-6 text-charcoal">
            {getTitle()}
          </h1>
          <p className="text-charcoal/80 text-lg">{getDescription()}</p>
        </div>
      </section>

      {/* Gallery */}
      <section className="py-16 bg-white">
        <div className="container-custom">
          {loading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-8 h-8 text-charcoal/30 animate-spin" />
            </div>
          ) : filteredImages.length === 0 ? (
            <div className="text-center py-24 text-charcoal/40">
              <p className="font-sans">
                {language === 'en'
                  ? 'No photos in this category yet.'
                  : 'Aún no hay fotos en esta categoría.'}
              </p>
            </div>
          ) : (
            <div className="columns-1 sm:columns-2 md:columns-3 gap-4 space-y-4">
              {filteredImages.map((item, idx) => (
                <div 
                  key={item.id} 
                  className="break-inside-avoid overflow-hidden rounded-md group cursor-pointer relative"
                  onClick={() => setLightboxIndex(idx)}
                >
                  {item.media_type === 'video' ? (
                    <video
                      src={item.public_url}
                      className="w-full object-cover rounded-md transition-transform duration-500 group-hover:scale-105"
                      muted
                      playsInline
                    />
                  ) : (
                    <img
                      src={item.public_url}
                      alt=""
                      className="w-full object-cover rounded-md transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Packages */}
          {getPackages().length > 0 && (
            <div className="mt-24">
              <h2 className="section-heading text-center mb-12 text-charcoal">
                {language === 'en' ? 'Investment & Packages' : 'Inversión y Paquetes'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {getPackages().map((pkg, idx) => (
                  <div
                    key={idx}
                    className={`p-8 rounded-lg border bg-white ${
                      pkg.featured
                        ? 'border-blush shadow-md relative transform hover:-translate-y-1 transition-all'
                        : 'border-gold/20 hover:shadow-sm transition-all'
                    }`}
                  >
                    {pkg.featured && (
                      <div className="absolute top-0 right-0 bg-blush text-white text-xs font-medium px-3 py-1 rounded-bl-md rounded-tr-lg">
                        {language === 'en' ? 'Most Popular' : 'Más Popular'}
                      </div>
                    )}
                    <h3 className="font-serif text-2xl mb-2 text-charcoal">
                      {language === 'en' ? pkg.name_en : pkg.name_es}
                    </h3>
                    {(pkg.time_es || pkg.time_en) && (
                      <p className="text-sm text-charcoal/70 mb-4">{language === 'en' ? pkg.time_en : pkg.time_es}</p>
                    )}
                    {(pkg.hours_es || pkg.hours_en) && (
                      <p className="text-sm text-charcoal/70 mb-4">{language === 'en' ? pkg.hours_en : pkg.hours_es}</p>
                    )}
                    <p className="text-3xl font-serif mb-6 text-charcoal">{pkg.price}</p>
                    <ul className="space-y-3 mb-8">
                      {(language === 'en' ? pkg.features_en : pkg.features_es).map((f, i) => (
                        <li key={i} className="flex items-start text-sm text-charcoal/80">
                          <CheckCircle className="text-blush mr-2 mt-1 flex-shrink-0" size={16} />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <Link
                      to="/contact"
                      className={`block w-full text-center ${pkg.featured ? 'btn-primary' : 'btn-secondary'}`}
                    >
                      {language === 'en' ? 'Inquire Now' : 'Consultar Ahora'}
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 md:py-24 bg-gold/10">
        <div className="container-custom">
          <div className="text-center">
            <h2 className="font-serif text-3xl md:text-4xl font-medium mb-6 text-charcoal">
              {language === 'en'
                ? 'Ready to Create Your Own Gallery?'
                : '¿Listo Para Crear Tu Propia Galería?'}
            </h2>
            <p className="text-lg text-charcoal/80 mb-8 max-w-2xl mx-auto">
              {language === 'en'
                ? "Let's work together to capture your special moments in a way that is authentic to you."
                : 'Trabajemos juntos para capturar tus momentos especiales de una manera que sea auténtica para ti.'}
            </p>
            <Link to="/contact" className="btn-primary">
              {language === 'en' ? 'Get Information' : 'Obtén Información'}
            </Link>
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {lightboxIndex !== null && filteredImages[lightboxIndex] && (
        <div 
          className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center animate-fade-in"
          onClick={closeLightbox}
        >
          {/* Close button */}
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 md:top-6 md:right-6 p-2 text-white/70 hover:text-white bg-black/20 hover:bg-black/40 rounded-full backdrop-blur-sm transition-all z-50"
            title="Close"
          >
            <X size={24} />
          </button>
          
          {/* Prev button */}
          {filteredImages.length > 1 && (
            <button
              onClick={handlePrev}
              className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 p-2 text-white/70 hover:text-white bg-black/20 hover:bg-black/40 rounded-full backdrop-blur-sm transition-all z-50"
              title="Previous"
            >
              <ChevronLeft size={32} />
            </button>
          )}
          
          {/* Next button */}
          {filteredImages.length > 1 && (
            <button
              onClick={handleNext}
              className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 p-2 text-white/70 hover:text-white bg-black/20 hover:bg-black/40 rounded-full backdrop-blur-sm transition-all z-50"
              title="Next"
            >
              <ChevronRight size={32} />
            </button>
          )}

          {/* Media Container */}
          <div
            className="max-w-[95vw] max-h-[90vh] flex items-center justify-center px-12 md:px-20"
            onClick={(e) => e.stopPropagation()}
          >
            {filteredImages[lightboxIndex].media_type === 'video' ? (
              <video
                src={filteredImages[lightboxIndex].public_url}
                className="max-w-full max-h-[90vh] object-contain rounded-md shadow-2xl"
                controls
                autoPlay
              />
            ) : (
              <img
                src={filteredImages[lightboxIndex].public_url}
                alt="Fullscreen"
                className="max-w-full max-h-[90vh] object-contain rounded-md shadow-2xl"
              />
            )}
          </div>
          
          {/* Image Counter */}
          {filteredImages.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-black/40 backdrop-blur-md rounded-full text-white/80 text-sm tracking-widest font-sans">
              {lightboxIndex + 1} / {filteredImages.length}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Portfolio;
