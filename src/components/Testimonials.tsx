import { useState, useEffect } from 'react';
import { Quote } from 'lucide-react';
import { useLanguageStore } from '@/lib/store';

const testimonials = [
  {
    id: 1,
    name: 'Sarah & Michael',
    role_es: 'Clientes de Boda',
    role_en: 'Wedding Clients',
    quote_es: "Daylis capturó la esencia del día de nuestra boda a la perfección. Su presencia tranquila y su ojo artístico resultaron en fotos que reflejan genuinamente nuestra relación y la alegría de nuestra celebración.",
    quote_en: "Daylis captured the essence of our wedding day perfectly. Her calm presence and artistic eye resulted in photos that genuinely reflect our relationship and the joy of our celebration.",
  },
  {
    id: 2,
    name: 'La Familia Johnson',
    role_es: 'Sesión Familiar',
    role_en: 'Family Session',
    quote_es: "Trabajar con Daylis fue maravilloso de principio a fin. Hizo que nuestros hijos se sintieran cómodos y capturó momentos espontáneos que atesoraremos para siempre.",
    quote_en: "Working with Daylis was wonderful from start to finish. She made our kids feel comfortable and captured candid moments that we will cherish forever.",
  },
  {
    id: 3,
    name: 'Emma & David',
    role_es: 'Sesión de Compromiso',
    role_en: 'Engagement Session',
    quote_es: "Daylis tiene un talento increíble para hacerte sentir a gusto frente a la cámara. Nuestras fotos de compromiso capturaron perfectamente esta etapa especial de nuestras vidas.",
    quote_en: "Daylis has an incredible talent for making you feel completely at ease in front of the camera. Our engagement photos perfectly captured this special season of our lives.",
  },
];

const Testimonials = () => {
  const { language } = useLanguageStore();
  const [activeIndex, setActiveIndex] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % testimonials.length);
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-24 bg-gold/10">
      <div className="container-custom">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h3 className="text-blush uppercase tracking-wide text-sm font-medium mb-3">
              {language === 'en' ? 'Testimonials' : 'Testimonios'}
            </h3>
            <h2 className="section-heading">
              {language === 'en' ? 'What My Clients Say' : 'Lo Que Dicen Mis Clientes'}
            </h2>
          </div>

          <div className="relative h-64">
            {testimonials.map((testimonial, index) => (
              <div
                key={testimonial.id}
                className={`absolute inset-0 flex flex-col items-center justify-center text-center transition-opacity duration-1000 ease-in-out ${
                  index === activeIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
                }`}
              >
                <Quote className="text-blush mb-6" size={32} />
                <p className="text-lg md:text-xl italic mb-6 px-6">
                  {language === 'en' ? testimonial.quote_en : testimonial.quote_es}
                </p>
                <div className="font-medium text-charcoal">{testimonial.name}</div>
                <div className="text-sm text-charcoal/70">
                  {language === 'en' ? testimonial.role_en : testimonial.role_es}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center mt-8">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveIndex(index)}
                className={`w-2 h-2 mx-1 rounded-full transition-all ${
                  index === activeIndex ? 'bg-blush w-4' : 'bg-charcoal/30'
                }`}
                aria-label={`Go to testimonial ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
