import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useLanguageStore } from '@/lib/store';
import { ArrowLeft, ChevronRight, MessageCircle, Camera } from 'lucide-react';

type ServiceCard = {
  id: string;
  title_es: string;
  title_en: string;
  subtitle_es: string;
  subtitle_en: string;
  photo_url: string;
  display_order: number;
};

const Reservation = () => {
  const { language } = useLanguageStore();
  const [services, setServices] = useState<ServiceCard[]>([]);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<ServiceCard | null>(null);

  // Booking form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [specialRequest, setSpecialRequest] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetch = async () => {
      const [{ data: servicesData }, { data: settingsData }] = await Promise.all([
        supabase.from('reservation_services').select('*').order('display_order', { ascending: true }),
        supabase.from('reservation_settings').select('*').limit(1).single(),
      ]);
      if (servicesData) setServices(servicesData);
      if (settingsData) setWhatsappNumber(settingsData.whatsapp_number || '');
      setLoading(false);
    };
    fetch();
  }, []);

  const t = {
    hero_subtitle: language === 'en' ? 'Book a Session' : 'Reserva una Sesión',
    hero_title: language === 'en' ? 'Choose Your Service' : 'Elige Tu Servicio',
    hero_desc:
      language === 'en'
        ? 'Select a photography session and book directly via WhatsApp in seconds.'
        : 'Selecciona una sesión fotográfica y reserva directamente por WhatsApp en segundos.',
    select_btn: language === 'en' ? 'Select this service' : 'Seleccionar este servicio',
    back: language === 'en' ? 'Back to services' : 'Volver a los servicios',
    chosen_service: language === 'en' ? 'Chosen Service' : 'Servicio elegido',
    your_info: language === 'en' ? 'Your Information' : 'Tu Información',
    full_name: language === 'en' ? 'Full Name' : 'Nombre Completo',
    phone: language === 'en' ? 'Phone Number' : 'Número de Teléfono',
    special: language === 'en' ? 'Special Request (optional)' : 'Solicitud Especial (opcional)',
    full_name_ph: language === 'en' ? 'Your full name' : 'Tu nombre completo',
    phone_ph: language === 'en' ? 'Your phone number' : 'Tu número de teléfono',
    special_ph:
      language === 'en'
        ? 'Any special request or notes...'
        : 'Cualquier solicitud especial o notas...',
    book_btn: language === 'en' ? 'Book via WhatsApp' : 'Reservar por WhatsApp',
    no_services:
      language === 'en'
        ? 'No services available yet. Please check back soon!'
        : '¡Aún no hay servicios disponibles. Por favor, vuelve pronto!',
  };

  const handleSelectService = (service: ServiceCard) => {
    setSelectedService(service);
    setFullName('');
    setPhone('');
    setSpecialRequest('');
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 50);
  };
  const handleWhatsApp = () => {
    if (!fullName.trim() || !phone.trim()) return;
    
    const title = language === 'en' ? selectedService?.title_en : selectedService?.title_es;

    // Hna khedemna b les emojis m'encodéyin naydin (b7al kif kaydiro f l'URL)
    const eCamera = '%F0%9F%93%B8';
    const ePerson = '%F0%9F%91%A4';
    const ePhone = '%F0%9F%93%9E';
    const eChat = '%F0%9F%92%AC';
    const ePray = '%F0%9F%99%8F';
    const br = '%0A'; // Hadik hiya rjou3 lster \n b loughat l'URL

    let msg = '';

    // Kanjm3o lmessage dialna: Text kanderou lih encodeURIComponent bo7do, w les emojis/br kanls9ohom kima homa
    if (language === 'en') {
      msg += encodeURIComponent('Hello! I would like to book a session:') + br + br;
      msg += '-' + ' ' + encodeURIComponent('Service: ' + title) + br;
      msg += '-' + ' ' + encodeURIComponent('Full Name: ' + fullName) + br;
      msg += '-' + ' ' + encodeURIComponent('Phone: ' + phone) + br;
      if (specialRequest.trim()) {
        msg += '-' + ' ' + encodeURIComponent('Special Request: ' + specialRequest) + br;
      }
      msg += br + encodeURIComponent('Thank you!');
    } else {
      msg += encodeURIComponent('¡Hola! Me gustaría reservar una sesión:') + br + br;
      msg += '-' + ' ' + encodeURIComponent('Servicio: ' + title) + br;
      msg += '-' + ' ' + encodeURIComponent('Nombre: ' + fullName) + br;
      msg += '-' + ' ' + encodeURIComponent('Teléfono: ' + phone) + br;
      if (specialRequest.trim()) {
        msg += '-' + ' ' + encodeURIComponent('Solicitud especial: ' + specialRequest) + br;
      }
      msg += br + encodeURIComponent('¡Gracias!');
    }

    const number = whatsappNumber.replace(/\D/g, '');
    window.open(`https://wa.me/${number}?text=${msg}`, '_blank');
  };

  const isFormValid = fullName.trim() !== '' && phone.trim() !== '';

  return (
    <div className="min-h-screen animate-fade-in pt-20">
      {/* Hero Banner */}
      <section className="relative py-20 bg-charcoal overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 30% 50%, #d4a5a5 0%, transparent 50%), radial-gradient(circle at 80% 20%, #c9a96e 0%, transparent 40%)',
          }}
        />
        <div className="container-custom relative z-10 text-center">
          <p className="text-blush uppercase tracking-widest text-xs font-sans font-medium mb-3">
            {t.hero_subtitle}
          </p>
          <h1 className="font-serif italic text-4xl md:text-5xl text-cream mb-4">{t.hero_title}</h1>
          <p className="text-cream/70 font-sans text-sm md:text-base max-w-lg mx-auto">{t.hero_desc}</p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 bg-offwhite">
        <div className="container-custom max-w-5xl">
          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="animate-spin w-10 h-10 border-2 border-charcoal/20 border-t-charcoal rounded-full" />
            </div>
          ) : selectedService ? (
            /* Booking View */
            <div className="max-w-2xl mx-auto">
              {/* Back Button */}
              <button
                onClick={() => setSelectedService(null)}
                className="flex items-center gap-2 text-charcoal/60 hover:text-charcoal transition-colors text-sm font-sans mb-8 group"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                {t.back}
              </button>

              {/* Selected Service Summary */}
              <div className="bg-white rounded-2xl border border-charcoal/10 shadow-sm overflow-hidden mb-8">
                <div className="bg-charcoal/5 px-5 py-3 border-b border-charcoal/10">
                  <p className="text-xs text-charcoal/50 font-sans uppercase tracking-widest">{t.chosen_service}</p>
                </div>
                <div className="p-5 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-offwhite flex-shrink-0 border border-charcoal/10">
                    {selectedService.photo_url ? (
                      <img
                        src={selectedService.photo_url}
                        alt={language === 'en' ? selectedService.title_en : selectedService.title_es}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Camera className="w-6 h-6 text-charcoal/30" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-serif text-lg text-charcoal">
                      {language === 'en' ? selectedService.title_en || selectedService.title_es : selectedService.title_es}
                    </p>
                    <p className="text-sm text-charcoal/60 font-sans mt-0.5">
                      {language === 'en'
                        ? selectedService.subtitle_en || selectedService.subtitle_es
                        : selectedService.subtitle_es}
                    </p>
                  </div>
                </div>
              </div>

              {/* Booking Form */}
              <div className="bg-white rounded-2xl border border-charcoal/10 shadow-sm overflow-hidden">
                <div className="bg-charcoal/5 px-5 py-3 border-b border-charcoal/10">
                  <p className="text-xs text-charcoal/50 font-sans uppercase tracking-widest">{t.your_info}</p>
                </div>
                <div className="p-6 space-y-5">
                  <div>
                    <label className="block text-xs text-charcoal/60 font-sans uppercase tracking-wider mb-1.5">
                      {t.full_name} <span className="text-blush">*</span>
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.full_name_ph}
                      className="w-full px-4 py-3 rounded-xl border border-charcoal/20 bg-offwhite focus:outline-none focus:ring-2 focus:ring-charcoal/20 font-sans text-sm text-charcoal"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-charcoal/60 font-sans uppercase tracking-wider mb-1.5">
                      {t.phone} <span className="text-blush">*</span>
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.phone_ph}
                      className="w-full px-4 py-3 rounded-xl border border-charcoal/20 bg-offwhite focus:outline-none focus:ring-2 focus:ring-charcoal/20 font-sans text-sm text-charcoal"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-charcoal/60 font-sans uppercase tracking-wider mb-1.5">
                      {t.special}
                    </label>
                    <textarea
                      value={specialRequest}
                      onChange={(e) => setSpecialRequest(e.target.value)}
                      placeholder={t.special_ph}
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border border-charcoal/20 bg-offwhite focus:outline-none focus:ring-2 focus:ring-charcoal/20 font-sans text-sm text-charcoal resize-none"
                    />
                  </div>

                  <button
                    onClick={handleWhatsApp}
                    disabled={!isFormValid}
                    className="w-full flex items-center justify-center gap-3 py-4 bg-green-500 hover:bg-green-600 text-white rounded-xl font-sans font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <MessageCircle className="w-5 h-5" />
                    {t.book_btn}
                  </button>
                  {!isFormValid && (
                    <p className="text-center text-xs text-charcoal/40 font-sans">
                      {language === 'en' ? '* Name and phone are required' : '* Nombre y teléfono son requeridos'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : services.length === 0 ? (
            /* Empty State */
            <div className="text-center py-24">
              <Camera className="w-12 h-12 text-charcoal/20 mx-auto mb-4" />
              <p className="text-charcoal/50 font-sans">{t.no_services}</p>
            </div>
          ) : (
            /* Service Cards Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="group bg-white rounded-2xl border border-charcoal/10 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col"
                >
                  {/* Card Photo */}
                  <div className="relative w-full h-44 overflow-hidden bg-offwhite">
                    {service.photo_url ? (
                      <img
                        src={service.photo_url}
                        alt={language === 'en' ? service.title_en : service.title_es}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Camera className="w-10 h-10 text-charcoal/20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>

                  {/* Card Content */}
                  <div className="p-4 flex flex-col flex-1">
                    <h3 className="font-serif text-base text-charcoal leading-snug mb-1">
                      {language === 'en' ? service.title_en || service.title_es : service.title_es}
                    </h3>
                    {(language === 'en' ? service.subtitle_en || service.subtitle_es : service.subtitle_es) && (
                      <p className="text-xs text-charcoal/60 font-sans leading-relaxed mb-4 flex-1">
                        {language === 'en' ? service.subtitle_en || service.subtitle_es : service.subtitle_es}
                      </p>
                    )}

                    <button
                      onClick={() => handleSelectService(service)}
                      className="mt-auto w-full flex items-center justify-center gap-2 py-2.5 bg-charcoal text-cream rounded-xl text-xs font-sans font-medium hover:bg-charcoal/80 transition-colors group-hover:bg-blush group-hover:text-charcoal"
                    >
                      {t.select_btn}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Reservation;
