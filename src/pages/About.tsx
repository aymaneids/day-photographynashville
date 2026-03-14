import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Heart, User, Map } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useLanguageStore } from '@/lib/store';
import { defaultAboutUs, AboutUsContent } from '@/components/admin/EditAboutUsSection';

const About = () => {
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
    <div className="pt-24 animate-fade-in">
      {/* Hero Section */}
      <section className="py-16 md:py-24 bg-offwhite">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center">
            <h3 className="text-blush uppercase tracking-wide text-sm font-medium mb-3">
              {language === 'en' ? 'About Me' : 'Acerca de Mí'}
            </h3>
            <h1 className="font-serif text-4xl md:text-5xl font-medium mb-6">
              {language === 'en' ? 'Meet Daylis Velazquez' : 'Conoce a Daylis Velazquez'}
            </h1>
            <p className="text-charcoal/80 text-lg mb-8 leading-relaxed">
              {language === 'en' 
                ? 'Professional Photographer in Nashville, capturing beautiful moments with an authentic approach. Telling your story through my lens.' 
                : 'Fotógrafa Profesional en Nashville, capturando bellos momentos con un enfoque auténtico. Contando tu historia a través de mi lente.'}
            </p>
          </div>
        </div>
      </section>

      {/* About Content */}
      <section className="py-16 md:py-24">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="aspect-[4/5] rounded-md overflow-hidden shadow-lg relative z-10">
                <img 
                  src={aboutUs.image_url || "https://i.ibb.co/5x6GdSM4/625463649-18393157912180829-8553101769552010216-n.jpg"}
                  alt={language === 'en' ? 'Daylis Velazquez, Professional Photographer' : 'Daylis Velazquez, Fotógrafa Profesional'}
                  className="w-full h-full object-cover transition-all duration-300"
                  style={{
                    objectPosition: `${aboutUs.image_position_x}% ${aboutUs.image_position_y}%`,
                  }}
                />
              </div>
              <div className="absolute -bottom-8 -right-8 w-2/3 h-1/2 bg-gold/20 rounded-md -z-10"></div>
            </div>
            
            <div className="space-y-6">
              <h2 className="font-serif text-3xl font-medium mb-2">
                {language === 'en' ? aboutUs.page_title_en : aboutUs.page_title}
              </h2>
              
              <p className="text-charcoal/80 leading-relaxed">
                {language === 'en' ? aboutUs.page_description_1_en : aboutUs.page_description_1}
              </p>
              
              <p className="text-charcoal/80 leading-relaxed">
                {language === 'en' ? aboutUs.page_description_2_en : aboutUs.page_description_2}
              </p>
              
              <p className="text-charcoal/80 leading-relaxed">
                {language === 'en' ? aboutUs.page_description_3_en : aboutUs.page_description_3}
              </p>
              
              <div className="pt-4">
                <Link to="/contact" className="btn-primary">
                  {language === 'en' ? 'Let\'s Work Together' : 'Trabajemos Juntos'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="py-16 md:py-24 bg-blush/10">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h3 className="text-blush uppercase tracking-wide text-sm font-medium mb-3">
              {language === 'en' ? 'My Philosophy' : 'Mi Filosofía'}
            </h3>
            <h2 className="section-heading">
              {language === 'en' ? 'Why I Love Photography' : 'Por Qué Amo la Fotografía'}
            </h2>
            <p className="text-charcoal/80">
              {language === 'en'
                ? 'Photography allows me to preserve fleeting moments and create tangible memories that will be treasured for generations.'
                : 'La fotografía me permite preservar momentos fugaces y crear recuerdos tangibles que serán atesorados por generaciones.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-md shadow-sm">
              <div className="flex mb-5">
                <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center mr-4">
                  <Camera className="text-blush" size={20} />
                </div>
                <h3 className="font-serif text-xl">
                  {language === 'en' ? 'My Approach' : 'Mi Enfoque'}
                </h3>
              </div>
              <p className="text-charcoal/80 leading-relaxed">
                {language === 'en'
                  ? 'I take a documentary approach to photography, focusing on candid moments while providing gentle direction when needed. I strive to make each session relaxed, allowing your authentic personalities to shine through.'
                  : 'Tomo un enfoque documental para la fotografía, enfocándome en momentos espontáneos mientras proporciono una dirección suave cuando es necesario. Me esfuerzo por hacer cada sesión relajada, permitiendo que sus auténticas personalidades brillen.'}
              </p>
            </div>
            
            <div className="bg-white p-8 rounded-md shadow-sm">
              <div className="flex mb-5">
                <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center mr-4">
                  <Heart className="text-blush" size={20} />
                </div>
                <h3 className="font-serif text-xl">
                  {language === 'en' ? 'Why It Matters' : 'Por Qué Importa'}
                </h3>
              </div>
              <p className="text-charcoal/80 leading-relaxed">
                {language === 'en'
                  ? 'I believe photographs are more than just images—they are tangible memories and emotional connections to our most cherished moments. My goal is to create images that transport you right back to how you felt in that moment, for years to come.'
                  : 'Creo que las fotografías son más que solo imágenes: son recuerdos tangibles y conexiones emocionales con nuestros momentos más preciados. Mi objetivo es crear imágenes que te transporten exactamente a cómo te sentiste en ese momento, durante muchos años.'}
              </p>
            </div>
            
            <div className="bg-white p-8 rounded-md shadow-sm">
              <div className="flex mb-5">
                <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center mr-4">
                  <User className="text-blush" size={20} />
                </div>
                <h3 className="font-serif text-xl">
                  {language === 'en' ? 'Client Experience' : 'Experiencia del Cliente'}
                </h3>
              </div>
              <p className="text-charcoal/80 leading-relaxed">
                {language === 'en'
                  ? 'From our first conversation to the delivery of your final gallery, I am committed to providing an exceptional experience, ensuring every client receives my full attention and dedication.'
                  : 'Desde nuestra primera conversación hasta la entrega de tu galería final, estoy comprometida a proporcionar una experiencia excepcional, para que cada cliente reciba mi completa atención y dedicación.'}
              </p>
            </div>
            
            <div className="bg-white p-8 rounded-md shadow-sm">
              <div className="flex mb-5">
                <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center mr-4">
                  <Map className="text-blush" size={20} />
                </div>
                <h3 className="font-serif text-xl">
                  {language === 'en' ? 'Service Areas' : 'Áreas de Servicio'}
                </h3>
              </div>
              <p className="text-charcoal/80 leading-relaxed">
                {language === 'en'
                  ? 'Based in Nashville, TN, I provide photography services throughout the local region. I am also available for destination weddings and sessions with additional travel fees.'
                  : 'Con base en Nashville, TN, brindo servicios fotográficos en toda la región local. También estoy disponible para bodas de destino y sesiones con tarifas de viaje adicionales.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-gold/10">
        <div className="container-custom">
          <div className="text-center">
            <h2 className="font-serif text-3xl md:text-4xl font-medium mb-6">
              {language === 'en' ? 'Ready to Create Beautiful Memories?' : '¿Listo Para Crear Hermosos Recuerdos?'}
            </h2>
            <p className="text-lg text-charcoal/80 mb-8 max-w-2xl mx-auto">
              {language === 'en'
                ? 'I would love to learn more about you and how I can help you capture your special moments.'
                : 'Me encantaría aprender más sobre ti y de cómo puedo ayudarte a capturar tus momentos especiales.'}
            </p>
            <Link to="/contact" className="btn-primary">
              {language === 'en' ? 'Get In Touch' : 'Ponte en Contacto'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
