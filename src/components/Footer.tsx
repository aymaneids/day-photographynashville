import { useState, useEffect } from 'react';
import { Facebook, Instagram, Mail, Phone, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguageStore } from '@/lib/store';
import { supabase } from '@/lib/supabase';

type FooterData = {
  phone: string;
  email: string;
  location_en: string;
  location_es: string;
  serving_en: string;
  serving_es: string;
  instagram_url: string;
  facebook_url: string;
};

const Footer = () => {
  const { language } = useLanguageStore();
  const [data, setData] = useState<FooterData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFooterData = async () => {
      try {
        const { data: footerData, error } = await supabase
          .from('footer_settings')
          .select('*')
          .limit(1)
          .single();

        if (error) {
          console.error('Error fetching footer settings:', error);
        } else if (footerData) {
          setData(footerData);
        }
      } catch (err) {
        console.error('Unexpected error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFooterData();
  }, []);

  return (
    <footer className="bg-offwhite border-t border-blush/20 text-charcoal py-12">
      <div className="container-custom">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
          {/* About/Contact Section */}
          <div className="space-y-4 text-center md:text-left relative min-h-[160px]">
            <h3 className="font-serif text-xl font-medium">
              {language === 'en' ? 'Daylis Velazquez Photography' : 'Daylis Velazquez Fotografía'}
            </h3>
            
            {loading ? (
              <div className="absolute inset-x-0 top-12 flex justify-center md:justify-start">
                <Loader2 className="w-5 h-5 text-charcoal/40 animate-spin" />
              </div>
            ) : data ? (
              <ul className="space-y-2">
                {data.phone && (
                  <li className="flex items-center justify-center md:justify-start gap-2">
                    <Phone size={16} />
                    <a href={`tel:${data.phone.replace(/[^0-9+]/g, '')}`} className="hover:text-blush transition-colors">
                      {data.phone}
                    </a>
                  </li>
                )}
                {data.email && (
                  <li className="flex items-center justify-center md:justify-start gap-2">
                    <Mail size={16} />
                    <a href={`mailto:${data.email}`} className="hover:text-blush transition-colors">
                      {data.email}
                    </a>
                  </li>
                )}
                <li>{language === 'en' ? data.location_en : data.location_es}</li>
                <li>{language === 'en' ? data.serving_en : data.serving_es}</li>
              </ul>
            ) : null}
          </div>
          
          {/* Navigation */}
          <div className="space-y-4 text-center md:text-left flex flex-col items-center md:items-start">
            <h3 className="font-serif text-xl font-medium w-full">
              {language === 'en' ? 'Navigation' : 'Navegación'}
            </h3>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2">
              <Link to="/" className="hover:text-blush transition-colors">{language === 'en' ? 'Home' : 'Inicio'}</Link>
              <Link to="/about" className="hover:text-blush transition-colors">{language === 'en' ? 'About' : 'Acerca de'}</Link>
              <Link to="/portfolio?category=weddings" className="hover:text-blush transition-colors">{language === 'en' ? 'Weddings' : 'Bodas'}</Link>
              <Link to="/portfolio?category=families" className="hover:text-blush transition-colors">{language === 'en' ? 'Families' : 'Familias'}</Link>
              <Link to="/portfolio" className="hover:text-blush transition-colors">{language === 'en' ? 'Portfolio' : 'Portafolio'}</Link>
              <Link to="/contact" className="hover:text-blush transition-colors">{language === 'en' ? 'Contact' : 'Contacto'}</Link>
            </div>
          </div>
          
          {/* Social/Subscribe */}
          <div className="space-y-4 text-center md:text-left flex flex-col items-center md:items-start">
            <h3 className="font-serif text-xl font-medium w-full">
              {language === 'en' ? 'Connect' : 'Conectar'}
            </h3>
            
            {!loading && data && (
              <div className="flex space-x-4 justify-center md:justify-start w-full">
                {data.instagram_url && (
                  <a 
                    href={data.instagram_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="bg-charcoal text-offwhite p-2 rounded-full hover:bg-blush transition-colors"
                    aria-label="Instagram"
                  >
                    <Instagram size={20} />
                  </a>
                )}
                {data.facebook_url && (
                  <a 
                    href={data.facebook_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="bg-charcoal text-offwhite p-2 rounded-full hover:bg-blush transition-colors"
                    aria-label="Facebook"
                  >
                    <Facebook size={20} />
                  </a>
                )}
              </div>
            )}
            
            <div className="pt-4">
              <Link to="/reservation" className="btn-secondary text-sm inline-block">
                {language === 'en' ? 'Book a Session' : 'Reserva una Sesión'}
              </Link>
            </div>
          </div>
        </div>
        
        <div className="mt-12 pt-6 border-t border-blush/20 text-center text-sm text-charcoal/70">
          <p>
            {language === 'en' 
              ? `© ${new Date().getFullYear()} Daylis Velazquez Photography. All rights reserved.` 
              : `© ${new Date().getFullYear()} Daylis Velazquez Fotografía. Todos los derechos reservados.`}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
