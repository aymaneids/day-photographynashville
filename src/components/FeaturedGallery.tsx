
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useLanguageStore } from '@/lib/store';

type Category = {
  id: string;
  name_es: string;
  name_en: string;
  subtitle_es: string;
  subtitle_en: string;
};

type FeaturedImage = {
  id: string;
  public_url: string;
};

const FeaturedGallery = () => {
  const { language } = useLanguageStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredImages, setFeaturedImages] = useState<Record<string, FeaturedImage>>({});
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      const { data: cats } = await supabase
        .from('gallery_categories')
        .select('id, name_es, name_en, subtitle_es, subtitle_en')
        .order('sort_order', { ascending: true })
        .limit(3); // max 3 categories in featured section

      if (!cats || cats.length === 0) {
        setLoading(false);
        return;
      }

      setCategories(cats as Category[]);

      const imageMap: Record<string, FeaturedImage> = {};
      await Promise.all(
        cats.map(async (cat) => {
          // First try featured image
          const { data: featured } = await supabase
            .from('gallery')
            .select('id, public_url')
            .eq('category_id', cat.id)
            .eq('is_featured', true)
            .eq('media_type', 'image')
            .order('created_at', { ascending: false })
            .limit(1);

          if (featured && featured.length > 0) {
            imageMap[cat.id] = featured[0] as FeaturedImage;
          } else {
            // Fall back to any image in category
            const { data: any } = await supabase
              .from('gallery')
              .select('id, public_url')
              .eq('category_id', cat.id)
              .eq('media_type', 'image')
              .order('created_at', { ascending: false })
              .limit(1);
            if (any && any.length > 0) imageMap[cat.id] = any[0] as FeaturedImage;
          }
        })
      );

      setFeaturedImages(imageMap);
      setLoading(false);
    };

    fetchData();
  }, []);

  // Fallback images per position if no DB image
  const FALLBACKS = [
    'https://i.ibb.co/DP6kttct/379449612-242307738353512-4996407780350441815-n.jpg',
    'https://i.ibb.co/s9qMZGpc/606899240-17904662895317054-8485475737349552979-n.jpg',
    'https://i.ibb.co/Z6sjdTBT/649246438-17914567740317054-8266067566892152261-n.jpg',
  ];

  if (loading) {
    return (
      <section className="py-20">
        <div className="container-custom">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <div className="h-4 bg-charcoal/10 rounded w-24 mx-auto mb-3" />
            <div className="h-8 bg-charcoal/10 rounded w-64 mx-auto mb-4" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-[400px] rounded-md bg-charcoal/10 animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (categories.length === 0) return null;

  const displayCats = categories.slice(0, 3);

  return (
    <section className="py-20">
      <div className="container-custom">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <h3 className="text-blush uppercase tracking-wide text-sm font-medium mb-3">
            {language === 'en' ? 'Featured Work' : 'Trabajo Destacado'}
          </h3>
          <h2 className="section-heading mb-4">
            {language === 'en' ? 'A Glimpse into My Portfolio' : 'Un Vistazo a Mi Portafolio'}
          </h2>
          <p className="text-charcoal/80">
            {language === 'en'
              ? 'From intimate weddings to family portraits, I capture genuine emotions and create timeless photographs.'
              : 'Desde bodas íntimas hasta retratos familiares, capturo emociones genuinas y creo fotografías atemporales.'}
          </p>
        </div>

        <div
          className={`grid grid-cols-1 gap-6 md:gap-8 ${
            displayCats.length === 1
              ? 'md:grid-cols-1 max-w-md mx-auto'
              : displayCats.length === 2
              ? 'md:grid-cols-2'
              : 'md:grid-cols-3'
          }`}
        >
          {displayCats.map((category, index) => {
            const fi = featuredImages[category.id];
            const imgUrl = fi?.public_url || FALLBACKS[index] || FALLBACKS[0];
            const name = language === 'en' ? category.name_en : category.name_es;
            const subtitle = language === 'en' ? category.subtitle_en : category.subtitle_es;

            return (
              <div key={category.id} className="group overflow-hidden rounded-md shadow-sm bg-white">
                <Link
                  to={`/portfolio?category=${category.id}`}
                  className="block relative h-[400px] overflow-hidden"
                >
                  <div className="absolute inset-0 bg-charcoal/40 group-hover:bg-charcoal/20 transition-all duration-500 z-10" />
                  <img
                    src={imgUrl}
                    alt={name}
                    onLoad={() => setLoadedImages((p) => ({ ...p, [category.id]: true }))}
                    className={`w-full h-full object-cover transition-all duration-700 ease-out ${
                      loadedImages[category.id] ? 'blur-0' : 'blur-sm'
                    } group-hover:scale-105`}
                  />
                  <div className="absolute inset-0 flex flex-col justify-end p-6 z-20">
                    <h3 className="font-serif text-2xl text-white mb-1">{name}</h3>
                    {subtitle && (
                      <p className="text-white/85 text-sm mb-4 leading-snug">{subtitle}</p>
                    )}
                    <div className="flex items-center text-white text-sm font-medium opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                      {language === 'en' ? 'View Gallery' : 'Ver Galería'}
                      <ArrowRight size={16} className="ml-2" />
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <Link to="/portfolio" className="btn-secondary">
            {language === 'en' ? 'View All Galleries' : 'Ver Todas las Galerías'}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedGallery;
