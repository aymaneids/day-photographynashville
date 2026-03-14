
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import FeaturedGallery from '../components/FeaturedGallery';
import Testimonials from '../components/Testimonials';
import { Camera, Heart, Clock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useLanguageStore } from '@/lib/store';
import { defaultAboutUs, AboutUsContent } from '@/components/admin/EditAboutUsSection';

const Index = () => {
  const { language } = useLanguageStore();
  const [aboutUs, setAboutUs] = useState<Omit<AboutUsContent, 'id'>>(defaultAboutUs);
  
  // Fetch About Us content
  useEffect(() => {
    const fetchAboutUs = async () => {
      const { data, error } = await supabase
        .from('about_us_content')
        .select('*')
        .limit(1)
        .single();
        
      if (!error && data) {
        setAboutUs(data);
      }
    };
    fetchAboutUs();
  }, []);

  // Scroll to top on page load
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen animate-fade-in">
      {/* Hero Section */}
      <Hero />

      {/* About Section */}
      <section className="py-20">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1">
              <h3 className="text-blush uppercase tracking-wide text-sm font-medium mb-3">
                {language === 'en' ? aboutUs.home_subtitle_en : aboutUs.home_subtitle}
              </h3>
              <h2 className="font-serif text-3xl md:text-4xl font-medium mb-5">
                {language === 'en' ? aboutUs.home_title_en : aboutUs.home_title}
              </h2>
              <p className="text-charcoal/80 mb-6 leading-relaxed">
                {language === 'en' ? aboutUs.home_description_1_en : aboutUs.home_description_1}
              </p>
              <p className="text-charcoal/80 mb-8 leading-relaxed">
                {language === 'en' ? aboutUs.home_description_2_en : aboutUs.home_description_2}
              </p>
              <Link to="/about" className="btn-primary">
                {language === 'en' ? aboutUs.home_button_text_en : aboutUs.home_button_text}
              </Link>
            </div>
            
            <div className="relative order-1 lg:order-2">
              <div className="aspect-[4/5] rounded-md overflow-hidden shadow-lg relative z-10">
                <img 
                  src={aboutUs.image_url || "https://i.ibb.co/5x6GdSM4/625463649-18393157912180829-8553101769552010216-n.jpg"}
                  alt={language === 'en' ? aboutUs.home_title_en : aboutUs.home_title}
                  className="w-full h-full object-cover transition-all duration-300"
                  style={{
                    objectPosition: `${aboutUs.image_position_x}% ${aboutUs.image_position_y}%`,
                  }}
                />
              </div>
              <div className="absolute -bottom-6 -left-6 w-2/3 h-2/3 bg-blush/20 rounded-md -z-10"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Overview */}
      <section className="py-20 bg-offwhite">
        <div className="container-custom">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <h3 className="text-blush uppercase tracking-wide text-sm font-medium mb-3">
              {language === 'en' ? 'My Approach' : 'Mi Enfoque'}
            </h3>
            <h2 className="section-heading">
              {language === 'en' ? 'Creating Unforgettable Memories' : 'Criando Recuerdos Inolvidables'}
            </h2>
            <p className="text-charcoal/80">
              {language === 'en'
                ? 'My photography style is defined by authentic connections, natural light, and timeless editing.'
                : 'Mi estilo fotográfico se define por conexiones auténticas, luz natural y una edición atemporal.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <Camera className="text-blush" />,
                title: language === 'en' ? 'Authentic Approach' : 'Enfoque Auténtico',
                description: language === 'en' 
                  ? 'I focus on creating a comfortable environment where genuine moments can unfold naturally.'
                  : 'Me enfoco en crear un ambiente cómodo donde los momentos genuinos puedan desarrollarse de manera natural.'
              },
              {
                icon: <Heart className="text-blush" />,
                title: language === 'en' ? 'Emotional Connection' : 'Conexión Emocional',
                description: language === 'en'
                  ? 'I believe in capturing the feelings and connections that make your relationships special.'
                  : 'Creo en capturar los sentimientos y conexiones que hacen que sus relaciones sean especiales.'
              },
              {
                icon: <Clock className="text-blush" />,
                title: language === 'en' ? 'Timeless Style' : 'Estilo Atemporal',
                description: language === 'en'
                  ? 'My editing style ensures your photos remain beautiful and relevant for a lifetime.'
                  : 'Mi estilo de edición asegura que sus fotos se mantengan hermosas y relevantes de por vida.'
              }
            ].map((item, index) => (
              <div key={index} className="bg-white p-8 rounded-md shadow-sm text-center">
                <div className="flex justify-center mb-5">
                  <div className="w-14 h-14 bg-gold/20 rounded-full flex items-center justify-center">
                    {item.icon}
                  </div>
                </div>
                <h3 className="font-serif text-xl mb-3">{item.title}</h3>
                <p className="text-charcoal/80">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Galleries */}
      <FeaturedGallery />

      {/* Testimonials */}
      <Testimonials />
    </div>
  );
};

export default Index;
