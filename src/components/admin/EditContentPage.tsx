import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import {
  ChevronDown,
  ChevronUp,
  Save,
  Upload,
  CheckCircle,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';
import { EditAboutUsSection } from './EditAboutUsSection';

type HeroContent = {
  id: string;
  subtitle: string;
  title: string;
  description: string;
  subtitle_en: string;
  title_en: string;
  description_en: string;
  image_url: string;
  image_position_x: number;
  image_position_y: number;
  button1_text: string;
  button1_text_en: string;
  button1_link: string;
  button2_text: string;
  button2_text_en: string;
  button2_link: string;
};

const defaultHero: Omit<HeroContent, 'id'> = {
  subtitle: 'Fotógrafa en Nashville TN',
  subtitle_en: 'Photographer in Nashville TN',
  title: 'Contando tu historia a través de mi lente',
  title_en: 'Telling your story through my lens',
  description: 'Conexiones auténticas, momentos orgánicos y un enfoque atemporal de la fotografía.',
  description_en: 'Authentic connections, organic moments, and a timeless approach to photography.',
  image_url: '',
  image_position_x: 50,
  image_position_y: 50,
  button1_text: 'Ver Portafolio',
  button1_text_en: 'View Portfolio',
  button1_link: '/portfolio',
  button2_text: 'Consultar Servicios',
  button2_text_en: 'Inquire Services',
  button2_link: '/contact',
};

const EditContentPage = () => {
  const [heroOpen, setHeroOpen] = useState(false);
  const [hero, setHero] = useState<HeroContent | null>(null);
  const [form, setForm] = useState(defaultHero);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch hero content from Supabase
  useEffect(() => {
    fetchHeroContent();
  }, []);

  const fetchHeroContent = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('hero_content')
      .select('*')
      .limit(1)
      .single();

    if (error) {
      console.error('Error fetching hero content:', error);
      setLoading(false);
      return;
    }

    if (data) {
      setHero(data);
      setForm({
        subtitle: data.subtitle,
        subtitle_en: data.subtitle_en || defaultHero.subtitle_en,
        title: data.title,
        title_en: data.title_en || defaultHero.title_en,
        description: data.description,
        description_en: data.description_en || defaultHero.description_en,
        image_url: data.image_url,
        image_position_x: data.image_position_x,
        image_position_y: data.image_position_y,
        button1_text: data.button1_text,
        button1_text_en: data.button1_text_en || defaultHero.button1_text_en,
        button1_link: data.button1_link,
        button2_text: data.button2_text,
        button2_text_en: data.button2_text_en || defaultHero.button2_text_en,
        button2_link: data.button2_link,
      });
      setPreviewImage(data.image_url);
    }
    setLoading(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show local preview immediately
    const localUrl = URL.createObjectURL(file);
    setPreviewImage(localUrl);
    setUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `hero-${Date.now()}.${fileExt}`;
      const filePath = `hero/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        // If bucket doesn't exist, show a helpful message
        setMessage({
          type: 'error',
          text: `Upload failed: ${uploadError.message}. Make sure the "images" storage bucket exists in Supabase.`,
        });
        setUploading(false);
        return;
      }

      const { data: urlData } = supabase.storage
        .from('images')
        .getPublicUrl(filePath);

      setForm((prev) => ({ ...prev, image_url: urlData.publicUrl }));
      setPreviewImage(urlData.publicUrl);
      setMessage({ type: 'success', text: 'Image uploaded successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to upload image.' });
    }

    setUploading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    try {
      if (hero?.id) {
        // Update existing row
        const { error } = await supabase
          .from('hero_content')
          .update({
            ...form,
            updated_at: new Date().toISOString(),
          })
          .eq('id', hero.id);

        if (error) {
          setMessage({ type: 'error', text: `Failed to save: ${error.message}` });
          setSaving(false);
          return;
        }
      } else {
        // Insert new row
        const { error } = await supabase
          .from('hero_content')
          .insert({ ...form });

        if (error) {
          setMessage({ type: 'error', text: `Failed to save: ${error.message}` });
          setSaving(false);
          return;
        }
      }

      setMessage({ type: 'success', text: 'Hero section saved successfully!' });
      await fetchHeroContent();
    } catch (err) {
      setMessage({ type: 'error', text: 'An unexpected error occurred.' });
    }

    setSaving(false);
    // Auto-dismiss message after 4 seconds
    setTimeout(() => setMessage(null), 4000);
  };

  const updateField = (field: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const displayImage = previewImage || form.image_url;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl md:text-3xl text-charcoal">Edit Content</h2>
        <p className="text-charcoal/60 mt-1 font-sans text-sm">
          Manage your website sections below
        </p>
      </div>

      {/* Hero Section Dropdown */}
      <div className="bg-white/80 backdrop-blur-sm rounded-xl border border-charcoal/10 overflow-hidden">
        {/* Dropdown Header */}
        <button
          onClick={() => setHeroOpen(!heroOpen)}
          className="w-full flex items-center justify-between p-5 hover:bg-charcoal/[0.02] transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blush/30 flex items-center justify-center">
              <ImageIcon className="w-5 h-5 text-charcoal/70" />
            </div>
            <div className="text-left">
              <h3 className="font-serif text-lg text-charcoal">Hero Section</h3>
              <p className="text-charcoal/50 text-xs font-sans">
                Edit the main banner of your website
              </p>
            </div>
          </div>
          {heroOpen ? (
            <ChevronUp className="w-5 h-5 text-charcoal/40" />
          ) : (
            <ChevronDown className="w-5 h-5 text-charcoal/40" />
          )}
        </button>

        {/* Dropdown Content */}
        {heroOpen && (
          <div className="border-t border-charcoal/10 p-5 space-y-6 animate-fade-in">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 text-charcoal/40 animate-spin" />
                <span className="ml-2 text-charcoal/50 text-sm font-sans">Loading...</span>
              </div>
            ) : (
              <>
                {/* Message */}
                {message && (
                  <div
                    className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-sans ${
                      message.type === 'success'
                        ? 'bg-green-50 border border-green-200 text-green-700'
                        : 'bg-red-50 border border-red-200 text-red-700'
                    }`}
                  >
                    {message.type === 'success' ? (
                      <CheckCircle className="w-4 h-4 flex-shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    )}
                    {message.text}
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left Column: Form Fields */}
                  <div className="space-y-4">
                    <h4 className="font-serif text-base text-charcoal border-b border-charcoal/10 pb-2">
                      Content Fields
                    </h4>

                    {/* Subtitle */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">
                          Subtitle (ES)
                        </label>
                        <input
                          type="text"
                          value={form.subtitle}
                          onChange={(e) => updateField('subtitle', e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-charcoal/15 bg-white text-charcoal text-sm font-sans focus:outline-none focus:ring-2 focus:ring-charcoal/15 focus:border-charcoal/25 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">
                          Subtitle (EN)
                        </label>
                        <input
                          type="text"
                          value={form.subtitle_en}
                          onChange={(e) => updateField('subtitle_en', e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-charcoal/15 bg-white text-charcoal text-sm font-sans focus:outline-none focus:ring-2 focus:ring-charcoal/15 focus:border-charcoal/25 transition-all"
                        />
                      </div>
                    </div>

                    {/* Title */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">
                          Title (ES)
                        </label>
                        <input
                          type="text"
                          value={form.title}
                          onChange={(e) => updateField('title', e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-charcoal/15 bg-white text-charcoal text-sm font-sans focus:outline-none focus:ring-2 focus:ring-charcoal/15 focus:border-charcoal/25 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">
                          Title (EN)
                        </label>
                        <input
                          type="text"
                          value={form.title_en}
                          onChange={(e) => updateField('title_en', e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-charcoal/15 bg-white text-charcoal text-sm font-sans focus:outline-none focus:ring-2 focus:ring-charcoal/15 focus:border-charcoal/25 transition-all"
                        />
                      </div>
                    </div>

                    {/* Description */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">
                          Description (ES)
                        </label>
                        <textarea
                          value={form.description}
                          onChange={(e) => updateField('description', e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2.5 rounded-lg border border-charcoal/15 bg-white text-charcoal text-sm font-sans focus:outline-none focus:ring-2 focus:ring-charcoal/15 focus:border-charcoal/25 transition-all resize-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">
                          Description (EN)
                        </label>
                        <textarea
                          value={form.description_en}
                          onChange={(e) => updateField('description_en', e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2.5 rounded-lg border border-charcoal/15 bg-white text-charcoal text-sm font-sans focus:outline-none focus:ring-2 focus:ring-charcoal/15 focus:border-charcoal/25 transition-all resize-none"
                        />
                      </div>
                    </div>

                    {/* Button 1 */}
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans truncate">
                          Btn 1 Text (ES)
                        </label>
                        <input
                          type="text"
                          value={form.button1_text}
                          onChange={(e) => updateField('button1_text', e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-charcoal/15 bg-white text-charcoal text-sm font-sans focus:outline-none focus:ring-2 focus:ring-charcoal/15 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans truncate">
                          Btn 1 Text (EN)
                        </label>
                        <input
                          type="text"
                          value={form.button1_text_en}
                          onChange={(e) => updateField('button1_text_en', e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-charcoal/15 bg-white text-charcoal text-sm font-sans focus:outline-none focus:ring-2 focus:ring-charcoal/15 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">
                          Btn 1 Link
                        </label>
                        <input
                          type="text"
                          value={form.button1_link}
                          onChange={(e) => updateField('button1_link', e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-charcoal/15 bg-white text-charcoal text-sm font-sans focus:outline-none focus:ring-2 focus:ring-charcoal/15 transition-all"
                        />
                      </div>
                    </div>

                    {/* Button 2 */}
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans truncate">
                          Btn 2 Text (ES)
                        </label>
                        <input
                          type="text"
                          value={form.button2_text}
                          onChange={(e) => updateField('button2_text', e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-charcoal/15 bg-white text-charcoal text-sm font-sans focus:outline-none focus:ring-2 focus:ring-charcoal/15 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans truncate">
                          Btn 2 Text (EN)
                        </label>
                        <input
                          type="text"
                          value={form.button2_text_en}
                          onChange={(e) => updateField('button2_text_en', e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-charcoal/15 bg-white text-charcoal text-sm font-sans focus:outline-none focus:ring-2 focus:ring-charcoal/15 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">
                          Btn 2 Link
                        </label>
                        <input
                          type="text"
                          value={form.button2_link}
                          onChange={(e) => updateField('button2_link', e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-charcoal/15 bg-white text-charcoal text-sm font-sans focus:outline-none focus:ring-2 focus:ring-charcoal/15 transition-all"
                        />
                      </div>
                    </div>

                    {/* Image Upload */}
                    <div>
                      <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">
                        Hero Image
                      </label>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploading}
                          className="flex items-center gap-2 px-4 py-2.5 bg-charcoal/5 hover:bg-charcoal/10 text-charcoal text-sm font-sans rounded-lg transition-colors disabled:opacity-50"
                        >
                          {uploading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Upload className="w-4 h-4" />
                          )}
                          {uploading ? 'Uploading...' : 'Upload Image'}
                        </button>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                        <span className="text-charcoal/40 text-xs font-sans truncate flex-1">
                          {form.image_url ? 'Image selected' : 'No image selected'}
                        </span>
                      </div>
                      {/* Or paste URL */}
                      <div className="mt-2">
                        <input
                          type="text"
                          value={form.image_url}
                          onChange={(e) => {
                            updateField('image_url', e.target.value);
                            setPreviewImage(e.target.value);
                          }}
                          placeholder="Or paste image URL here..."
                          className="w-full px-3 py-2 rounded-lg border border-charcoal/10 bg-charcoal/[0.02] text-charcoal text-xs font-sans focus:outline-none focus:ring-1 focus:ring-charcoal/15 transition-all"
                        />
                      </div>
                    </div>

                    {/* Image Position Controls */}
                    <div className="space-y-3">
                      <h4 className="font-serif text-base text-charcoal border-b border-charcoal/10 pb-2">
                        Image Position
                      </h4>

                      {/* X Position Slider */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-sm font-medium text-charcoal font-sans">
                            Horizontal Position
                          </label>
                          <span className="text-xs text-charcoal/50 font-sans bg-charcoal/5 px-2 py-0.5 rounded">
                            {form.image_position_x}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={form.image_position_x}
                          onChange={(e) => updateField('image_position_x', parseInt(e.target.value))}
                          className="w-full h-2 bg-charcoal/10 rounded-full appearance-none cursor-pointer accent-charcoal"
                        />
                        <div className="flex justify-between text-[10px] text-charcoal/30 font-sans mt-0.5">
                          <span>Left</span>
                          <span>Center</span>
                          <span>Right</span>
                        </div>
                      </div>

                      {/* Y Position Slider */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-sm font-medium text-charcoal font-sans">
                            Vertical Position
                          </label>
                          <span className="text-xs text-charcoal/50 font-sans bg-charcoal/5 px-2 py-0.5 rounded">
                            {form.image_position_y}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={form.image_position_y}
                          onChange={(e) => updateField('image_position_y', parseInt(e.target.value))}
                          className="w-full h-2 bg-charcoal/10 rounded-full appearance-none cursor-pointer accent-charcoal"
                        />
                        <div className="flex justify-between text-[10px] text-charcoal/30 font-sans mt-0.5">
                          <span>Top</span>
                          <span>Center</span>
                          <span>Bottom</span>
                        </div>
                      </div>
                    </div>

                    {/* Save Button */}
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-charcoal text-cream rounded-lg font-sans font-medium text-sm hover:bg-charcoal/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          Save Changes
                        </>
                      )}
                    </button>
                  </div>

                  {/* Right Column: Live Preview */}
                  <div className="space-y-3">
                    <h4 className="font-serif text-base text-charcoal border-b border-charcoal/10 pb-2">
                      Live Preview
                    </h4>

                    {/* Preview Box - mimics the hero section */}
                    <div className="relative rounded-xl overflow-hidden border border-charcoal/10 shadow-lg" style={{ aspectRatio: '16/9' }}>
                      {/* Background Image */}
                      {displayImage ? (
                        <img
                          src={displayImage}
                          alt="Hero preview"
                          className="absolute inset-0 w-full h-full object-cover transition-all duration-300"
                          style={{
                            objectPosition: `${form.image_position_x}% ${form.image_position_y}%`,
                          }}
                        />
                      ) : (
                        <div className="absolute inset-0 bg-charcoal/10 flex items-center justify-center">
                          <div className="text-center">
                            <ImageIcon className="w-10 h-10 text-charcoal/20 mx-auto mb-2" />
                            <p className="text-charcoal/30 text-xs font-sans">No image selected</p>
                          </div>
                        </div>
                      )}

                      {/* Dark Overlay */}
                      <div className="absolute inset-0 bg-black/30" />

                      {/* Content Overlay */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 z-10">
                        <p className="text-gold text-[10px] md:text-xs uppercase tracking-wider font-serif mb-1">
                          {form.subtitle || 'Subtitle'}
                        </p>
                        <h3 className="text-white font-serif text-sm md:text-base lg:text-lg font-medium mb-1 max-w-xs mx-auto leading-tight">
                          {form.title || 'Title'}
                        </h3>
                        <p className="text-white/80 text-[8px] md:text-[10px] max-w-xs mx-auto mb-3 font-sans leading-relaxed">
                          {form.description || 'Description'}
                        </p>
                        <div className="flex gap-2">
                          <span className="px-3 py-1 text-[8px] md:text-[9px] bg-white/10 backdrop-blur-sm text-white border border-white/30 rounded font-sans">
                            {form.button1_text || 'Button 1'}
                          </span>
                          <span className="px-3 py-1 text-[8px] md:text-[9px] bg-cream text-charcoal rounded font-sans">
                            {form.button2_text || 'Button 2'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-charcoal/40 text-xs font-sans text-center">
                      This is how your hero section will look on the website
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* About Us Section & Page Dropdown */}
      <EditAboutUsSection setMessage={setMessage} />
    </div>
  );
};

export default EditContentPage;
