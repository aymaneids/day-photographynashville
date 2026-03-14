
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useLanguageStore } from '@/lib/store';

// Fallback hero data
const fallbackHero = {
  subtitle: 'Fotógrafa en Nashville TN',
  subtitle_en: 'Photographer in Nashville TN',
  title: 'Contando tu historia a través de mi lente',
  title_en: 'Telling your story through my lens',
  description: 'Conexiones auténticas, momentos orgánicos y un enfoque atemporal de la fotografía.',
  description_en: 'Authentic connections, organic moments, and a timeless approach to photography.',
  image_url: 'https://i.ibb.co/rRxQFc85/489893005-18355893649180829-6023235195354376214-n.jpg',
  image_position_x: 50,
  image_position_y: 50,
  button1_text: 'Ver Portafolio',
  button1_text_en: 'View Portfolio',
  button1_link: '/portfolio',
  button2_text: 'Consultar Servicios',
  button2_text_en: 'Inquire Services',
  button2_link: '/contact',
};

type HeroData = typeof fallbackHero;

const Hero = () => {
  const { language } = useLanguageStore();
  const [isLoaded, setIsLoaded] = useState(false);
  const [hero, setHero] = useState<HeroData>(fallbackHero);

  // Fetch hero content from Supabase
  useEffect(() => {
    const fetchHero = async () => {
      try {
        const { data, error } = await supabase
          .from('hero_content')
          .select('*')
          .limit(1)
          .single();

        if (!error && data) {
          setHero({
            subtitle: data.subtitle || fallbackHero.subtitle,
            subtitle_en: data.subtitle_en || fallbackHero.subtitle_en,
            title: data.title || fallbackHero.title,
            title_en: data.title_en || fallbackHero.title_en,
            description: data.description || fallbackHero.description,
            description_en: data.description_en || fallbackHero.description_en,
            image_url: data.image_url || fallbackHero.image_url,
            image_position_x: data.image_position_x ?? 50,
            image_position_y: data.image_position_y ?? 50,
            button1_text: data.button1_text || fallbackHero.button1_text,
            button1_text_en: data.button1_text_en || fallbackHero.button1_text_en,
            button1_link: data.button1_link || fallbackHero.button1_link,
            button2_text: data.button2_text || fallbackHero.button2_text,
            button2_text_en: data.button2_text_en || fallbackHero.button2_text_en,
            button2_link: data.button2_link || fallbackHero.button2_link,
          });
        }
      } catch (err) {
        console.error('Error fetching hero content:', err);
      }
    };

    fetchHero();
    setIsLoaded(true);
  }, []);

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Hero Image */}
      <div className="absolute inset-0 w-full h-full">
        <div className="absolute inset-0 w-full h-full">
          <img
            src={hero.image_url}
            alt="Fotografía por Daylis Velazquez"
            className={`w-full h-full object-cover transition-all duration-1000 
              ${isLoaded ? 'blur-0' : 'blur-md'}`}
            style={{
              objectPosition: `${hero.image_position_x}% ${hero.image_position_y}%`,
            }}
          />
          {/* Dark overlay */}
          <div className="absolute inset-0 bg-black/30"></div>
        </div>
      </div>

      {/* Hero Content */}
      <div className="relative h-full flex flex-col items-center justify-center text-center px-4 text-white z-10">
        <div className="animate-fade-in-up">
          <h2 className="font-serif text-xl md:text-2xl lg:text-3xl uppercase tracking-wider mb-2 text-gold">
            {language === 'en' ? hero.subtitle_en : hero.subtitle}
          </h2>
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-medium mb-6 max-w-4xl mx-auto">
            {language === 'en' ? hero.title_en : hero.title}
          </h1>
          <p className="text-lg md:text-xl max-w-2xl mx-auto mb-10 text-offwhite/90">
            {language === 'en' ? hero.description_en : hero.description}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to={hero.button1_link} 
              className="bg-white/10 backdrop-blur-sm text-white border border-white/30 px-6 py-3 rounded-md hover:bg-white/20 transition-all duration-300 flex items-center justify-center gap-2"
            >
              {language === 'en' ? hero.button1_text_en : hero.button1_text}
              <ChevronRight size={16} />
            </Link>
            <Link 
              to={hero.button2_link} 
              className="bg-cream text-charcoal px-6 py-3 rounded-md hover:bg-blush transition-all duration-300 flex items-center justify-center gap-2"
            >
              {language === 'en' ? hero.button2_text_en : hero.button2_text}
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      {/* Scroll down indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-10 h-10 flex items-center justify-center text-white/90">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default Hero;
