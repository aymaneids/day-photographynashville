
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Globe } from 'lucide-react';
import { useLanguageStore } from '@/lib/store';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const { language, toggleLanguage } = useLanguageStore();
  
  // Handle scroll events
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  // Close mobile menu when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [location]);
  // Only transparent at the top of the homepage
  const isTransparent = location.pathname === '/' && !isScrolled;

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isTransparent 
          ? 'bg-transparent py-4' 
          : `bg-cream/95 backdrop-blur-md shadow-sm ${isScrolled ? 'py-2' : 'py-4'}`
      }`}
    >
      <div className="container-custom">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link 
            to="/" 
            className={`${isTransparent ? 'text-gold' : 'text-charcoal'} font-serif italic text-2xl md:text-3xl tracking-wide transition-all duration-300`}
          >
            Daylis Velazquez
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <nav className="flex items-center space-x-6">
              {[
                { name: language === 'en' ? 'Home' : 'Inicio', path: '/' },
                { name: language === 'en' ? 'About' : 'Acerca de', path: '/about' },
                { name: language === 'en' ? 'Portfolio' : 'Portafolio', path: '/portfolio' },
                { name: language === 'en' ? 'Reservation' : 'Reservar', path: '/reservation' },
              ].map(({ name, path }) => (
                <Link
                  key={name}
                  to={path}
                  className={`text-sm py-1 transition-all duration-300 hover:text-blush ${
                    isTransparent ? 'text-gold' : 'text-charcoal'
                  } ${
                    location.pathname === path ? 'font-medium border-b border-blush' : 'font-normal'
                  }`}
                >
                  {name}
                </Link>
              ))}
            </nav>
            
            {/* Language Switcher */}
            <button 
              onClick={toggleLanguage}
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-blush ${
                isTransparent ? 'text-gold' : 'text-charcoal'
              }`}
              aria-label="Toggle language"
            >
              <Globe size={16} />
              <span>{language === 'en' ? 'EN' : 'ES'}</span>
            </button>
          </div>
          
          {/* Mobile Menu Button */}
          <button 
            className={`md:hidden transition-colors duration-300 ${isTransparent ? 'text-gold' : 'text-charcoal'}`}
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      
      {/* Mobile Navigation */}
      <div 
        className={`fixed inset-0 bg-cream/95 backdrop-blur-md z-40 pt-20 transform transition-transform duration-300 ease-in-out md:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <nav className="flex flex-col items-center space-y-6 p-6">
          {[
            { name: language === 'en' ? 'Home' : 'Inicio', path: '/' },
            { name: language === 'en' ? 'About' : 'Acerca de', path: '/about' },
            { name: language === 'en' ? 'Portfolio' : 'Portafolio', path: '/portfolio' },
            { name: language === 'en' ? 'Reservation' : 'Reservar', path: '/reservation' },
          ].map(({ name, path }) => (
            <Link
              key={name}
              to={path}
              className={`text-lg text-charcoal py-2 transition-all duration-300 hover:text-blush ${
                location.pathname === path ? 'font-medium border-b border-blush' : 'font-normal'
              }`}
            >
              {name}
            </Link>
          ))}
          
          <button 
            onClick={() => {
              toggleLanguage();
              setIsOpen(false);
            }}
            className="flex items-center gap-2 mt-4 px-4 py-2 border border-charcoal/20 rounded-full text-charcoal hover:bg-cream transition-colors"
          >
            <Globe size={18} />
            <span>{language === 'en' ? 'English' : 'Español'}</span>
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
