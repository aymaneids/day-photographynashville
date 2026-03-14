import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone, Instagram, Facebook } from 'lucide-react';
import { useLanguageStore } from '@/lib/store';

const ContactInfo = () => {
  const { language } = useLanguageStore();

  return (
    <section className="py-16 bg-offwhite">
      <div className="container-custom">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <h3 className="text-blush uppercase tracking-wide text-sm font-medium mb-3">
            {language === 'en' ? 'Get in touch' : 'Ponte en contacto'}
          </h3>
          <h2 className="section-heading mb-4">
            {language === 'en' ? "Let's Connect" : 'Conectemos'}
          </h2>
          <p className="text-charcoal/80">
            {language === 'en' 
              ? 'Based in Nashville, TN, serving clients with their photography needs.' 
              : 'Basado en Nashville, TN, sirviendo a clientes con sus necesidades fotográficas.'}
          </p>
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 max-w-4xl mx-auto">
          <div className="text-center md:text-left">
            <h3 className="font-serif text-2xl mb-4">
              {language === 'en' ? 'Ready to book?' : '¿Listo para reservar?'}
            </h3>
            <p className="text-charcoal/80 mb-6 max-w-md">
              {language === 'en'
                ? 'I would love to hear about your photography needs and how I can help you capture your special moments.'
                : 'Me encantaría saber sobre tus necesidades fotográficas y cómo puedo ayudarte a capturar tus momentos especiales.'}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/reservation" className="btn-primary">
                {language === 'en' ? 'Book' : 'Reservar'}
              </Link>
              <a 
                href="mailto:contacto@daylisvelazquez.com" 
                className="btn-secondary"
              >
                {language === 'en' ? 'Send Email' : 'Enviar Correo'}
              </a>
            </div>
          </div>
          
          <div className="flex flex-col gap-4 mt-6 md:mt-0">
            <a 
              href="https://goo.gl/maps/1234" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-charcoal hover:text-blush transition-colors group"
            >
              <div className="w-10 h-10 bg-blush/20 rounded-full flex items-center justify-center group-hover:bg-blush/30 transition-colors">
                <MapPin size={18} />
              </div>
              <span>Nashville, TN</span>
            </a>
            <a 
              href="tel:9203231114" 
              className="flex items-center gap-3 text-charcoal hover:text-blush transition-colors group"
            >
              <div className="w-10 h-10 bg-blush/20 rounded-full flex items-center justify-center group-hover:bg-blush/30 transition-colors">
                <Phone size={18} />
              </div>
              <span>(920) 323-1114</span>
            </a>
            <a 
              href="mailto:contacto@daylisvelazquez.com" 
              className="flex items-center gap-3 text-charcoal hover:text-blush transition-colors group"
            >
              <div className="w-10 h-10 bg-blush/20 rounded-full flex items-center justify-center group-hover:bg-blush/30 transition-colors">
                <Mail size={18} />
              </div>
              <span>contacto@daylisvelazquez.com</span>
            </a>
          </div>
        </div>
        
        <div className="flex justify-center mt-12 gap-6">
          <a 
            href="https://instagram.com/day_photographynashville" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-charcoal hover:text-blush transition-colors"
            aria-label="Follow on Instagram"
          >
            <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center hover:bg-gold/30 transition-colors">
              <Instagram size={20} />
            </div>
          </a>
          <a 
            href="https://facebook.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-charcoal hover:text-blush transition-colors"
            aria-label="Follow on Facebook"
          >
            <div className="w-12 h-12 bg-gold/20 rounded-full flex items-center justify-center hover:bg-gold/30 transition-colors">
              <Facebook size={20} />
            </div>
          </a>
        </div>
      </div>
    </section>
  );
};

export default ContactInfo;
