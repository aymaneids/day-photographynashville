import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Save, Loader2, Phone, Mail, MapPin, Instagram, Facebook } from 'lucide-react';
import { toast } from 'sonner';

type FooterData = {
  id?: string;
  phone: string;
  email: string;
  location_en: string;
  location_es: string;
  serving_en: string;
  serving_es: string;
  instagram_url: string;
  facebook_url: string;
};

const FooterSettings = () => {
  const [data, setData] = useState<FooterData>({
    phone: '',
    email: '',
    location_en: '',
    location_es: '',
    serving_en: '',
    serving_es: '',
    instagram_url: '',
    facebook_url: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchFooterSettings = async () => {
      try {
        const { data: footerData, error } = await supabase
          .from('footer_settings')
          .select('*')
          .limit(1)
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Error fetching footer settings:', error);
          toast.error('Failed to load footer settings');
        } else if (footerData) {
          setData(footerData);
        }
      } catch (err) {
        console.error('Unexpected error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFooterSettings();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Check for a valid auth session first
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData?.session) {
        // Try to refresh the session
        const { error: refreshError } = await supabase.auth.refreshSession();
        if (refreshError) {
          toast.error('Your session has expired. Please log out and log back in.');
          setSaving(false);
          return;
        }
      }

      // Build the update payload — strip id and updated_at
      const { id: rowId, ...updateFields } = data;
      const payload = {
        ...updateFields,
        updated_at: new Date().toISOString(),
      };

      if (rowId) {
        // Use update (PATCH) — do NOT chain .single() to avoid 406 errors
        const { error, data: rows } = await supabase
          .from('footer_settings')
          .update(payload)
          .eq('id', rowId)
          .select();

        if (error) throw error;

        if (rows && rows.length > 0) {
          setData(rows[0]);
        }
      } else {
        // No row exists yet — insert a new one
        const { error, data: rows } = await supabase
          .from('footer_settings')
          .insert([payload])
          .select();

        if (error) throw error;

        if (rows && rows.length > 0) {
          setData(rows[0]);
        }
      }

      toast.success('Footer settings saved successfully');
    } catch (err: any) {
      console.error('Error saving footer settings:', err);
      if (err?.code === '42501') {
        toast.error('Permission denied. Please log out and log back in.');
      } else {
        toast.error('Failed to save footer settings');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-charcoal/40" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-charcoal/10 p-6 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-serif text-2xl text-charcoal flex items-center gap-2">
            Footer Settings
          </h2>
          <p className="text-charcoal/60 text-sm font-sans mt-1">
            Manage contact information and social links displayed in the footer.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-charcoal text-cream hover:bg-charcoal/90 px-6 py-2.5 rounded-lg flex items-center gap-2 transition-all font-sans text-sm font-medium shadow-sm hover:shadow-md disabled:opacity-70"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Information */}
        <div className="bg-white rounded-2xl border border-charcoal/10 p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b border-charcoal/5 pb-4">
            <Phone className="w-5 h-5 text-charcoal/60" />
            <h3 className="font-serif text-lg text-charcoal">Contact Details</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">Phone Number</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40"><Phone className="w-4 h-4" /></span>
                <input
                  type="text"
                  name="phone"
                  value={data.phone}
                  onChange={handleChange}
                  placeholder="(123) 456-7890"
                  className="w-full pl-10 pr-4 py-2 bg-cream/50 border border-charcoal/10 rounded-lg focus:outline-none focus:ring-1 focus:ring-charcoal/30 text-charcoal font-sans"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">Email Address</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40"><Mail className="w-4 h-4" /></span>
                <input
                  type="email"
                  name="email"
                  value={data.email}
                  onChange={handleChange}
                  placeholder="contact@example.com"
                  className="w-full pl-10 pr-4 py-2 bg-cream/50 border border-charcoal/10 rounded-lg focus:outline-none focus:ring-1 focus:ring-charcoal/30 text-charcoal font-sans"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="bg-white rounded-2xl border border-charcoal/10 p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b border-charcoal/5 pb-4">
            <Instagram className="w-5 h-5 text-charcoal/60" />
            <h3 className="font-serif text-lg text-charcoal">Social Links</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">Instagram URL</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40"><Instagram className="w-4 h-4" /></span>
                <input
                  type="url"
                  name="instagram_url"
                  value={data.instagram_url}
                  onChange={handleChange}
                  placeholder="https://instagram.com/..."
                  className="w-full pl-10 pr-4 py-2 bg-cream/50 border border-charcoal/10 rounded-lg focus:outline-none focus:ring-1 focus:ring-charcoal/30 text-charcoal font-sans"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">Facebook URL</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40"><Facebook className="w-4 h-4" /></span>
                <input
                  type="url"
                  name="facebook_url"
                  value={data.facebook_url}
                  onChange={handleChange}
                  placeholder="https://facebook.com/..."
                  className="w-full pl-10 pr-4 py-2 bg-cream/50 border border-charcoal/10 rounded-lg focus:outline-none focus:ring-1 focus:ring-charcoal/30 text-charcoal font-sans"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Location Texts */}
        <div className="bg-white rounded-2xl border border-charcoal/10 p-6 shadow-sm space-y-6 lg:col-span-2">
          <div className="flex items-center gap-2 border-b border-charcoal/5 pb-4">
            <MapPin className="w-5 h-5 text-charcoal/60" />
            <h3 className="font-serif text-lg text-charcoal">Location Details (Bilingual)</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-sans font-medium text-charcoal border-b border-charcoal/5 pb-2">English</h4>
              <div>
                <label className="block text-sm font-medium text-charcoal mb-1">Base Location</label>
                <input
                  type="text"
                  name="location_en"
                  value={data.location_en}
                  onChange={handleChange}
                  placeholder="Based in Nashville, TN"
                  className="w-full px-4 py-2 bg-cream/50 border border-charcoal/10 rounded-lg focus:outline-none focus:ring-1 focus:ring-charcoal/30 text-charcoal font-sans"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal mb-1">Service Area</label>
                <input
                  type="text"
                  name="serving_en"
                  value={data.serving_en}
                  onChange={handleChange}
                  placeholder="Serving Nashville and surrounding areas"
                  className="w-full px-4 py-2 bg-cream/50 border border-charcoal/10 rounded-lg focus:outline-none focus:ring-1 focus:ring-charcoal/30 text-charcoal font-sans"
                />
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-sans font-medium text-charcoal border-b border-charcoal/5 pb-2">Spanish</h4>
              <div>
                <label className="block text-sm font-medium text-charcoal mb-1">Ubicación Base</label>
                <input
                  type="text"
                  name="location_es"
                  value={data.location_es}
                  onChange={handleChange}
                  placeholder="Basado en Nashville, TN"
                  className="w-full px-4 py-2 bg-cream/50 border border-charcoal/10 rounded-lg focus:outline-none focus:ring-1 focus:ring-charcoal/30 text-charcoal font-sans"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal mb-1">Área de Servicio</label>
                <input
                  type="text"
                  name="serving_es"
                  value={data.serving_es}
                  onChange={handleChange}
                  placeholder="Sirviendo a Nashville y alrededores"
                  className="w-full px-4 py-2 bg-cream/50 border border-charcoal/10 rounded-lg focus:outline-none focus:ring-1 focus:ring-charcoal/30 text-charcoal font-sans"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FooterSettings;
