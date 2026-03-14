import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import {
  ChevronDown,
  ChevronUp,
  Save,
  Upload,
  Loader2,
  Image as ImageIcon,
  User,
} from 'lucide-react';

export type AboutUsContent = {
  id: string;
  home_subtitle: string;
  home_subtitle_en: string;
  home_title: string;
  home_title_en: string;
  home_description_1: string;
  home_description_1_en: string;
  home_description_2: string;
  home_description_2_en: string;
  home_button_text: string;
  home_button_text_en: string;
  page_subtitle: string;
  page_subtitle_en: string;
  page_title: string;
  page_title_en: string;
  page_description_1: string;
  page_description_1_en: string;
  page_description_2: string;
  page_description_2_en: string;
  page_description_3: string;
  page_description_3_en: string;
  image_url: string;
  image_position_x: number;
  image_position_y: number;
};

export const defaultAboutUs: Omit<AboutUsContent, 'id'> = {
  home_subtitle: 'Acerca de Mí',
  home_subtitle_en: 'About Me',
  home_title: 'Hola, soy Daylis Velazquez',
  home_title_en: 'Hello, I\'m Daylis Velazquez',
  home_description_1: 'Soy fotógrafa profesional basada en Nashville, TN dedicada a capturar momentos auténticos y crear imágenes atemporales. Contando tu historia a través de mi lente, mi enfoque se centra en construir conexiones genuinas y documentar momentos reales y sin guion.',
  home_description_1_en: 'I am a professional photographer based in Nashville, TN dedicated to capturing authentic moments and creating timeless images. Telling your story through my lens, my approach focuses on building genuine connections and documenting real, unscripted moments.',
  home_description_2: 'Ubicada en Nashville, ofrezco mis servicios fotográficos tanto a nivel local como en las áreas circundantes.',
  home_description_2_en: 'Located in Nashville, I offer my photography services locally and in surrounding areas.',
  home_button_text: 'Conoce Más Sobre Mí',
  home_button_text_en: 'Learn More About Me',
  page_subtitle: 'Acerca de Mí',
  page_subtitle_en: 'About Me',
  page_title: 'Hola, soy Daylis',
  page_title_en: 'Hello, I\'m Daylis',
  page_description_1: 'Soy una fotógrafa profesional afincada en Nashville, especializándome en retratos y eventos especiales. Mi pasión es contar tu historia a través de mi lente, capturando esos momentos auténticos que perduran para siempre.',
  page_description_1_en: 'I am a professional photographer based in Nashville, specializing in portraits and special events. My passion is telling your story through my lens, capturing those authentic moments that last forever.',
  page_description_2: 'Mi enfoque hacia la fotografía se centra en crear un ambiente relajado y cómodo donde puedan brillar conexiones genuinas. Creo que las fotografías más hermosas provienen de momentos y emociones reales, no de poses forzadas.',
  page_description_2_en: 'My approach to photography is focused on creating a relaxed and comfortable environment where genuine connections can shine. I believe the most beautiful photographs come from real moments and emotions, not forced poses.',
  page_description_3: 'Cuando no estoy detrás de la cámara, me encanta explorar la belleza de Nashville, pasar tiempo con mis seres queridos y planear nuevos proyectos creativos.',
  page_description_3_en: 'When I am not behind the camera, I love exploring the beauty of Nashville, spending time with loved ones, and planning new creative projects.',
  image_url: '',
  image_position_x: 50,
  image_position_y: 50,
};

export const EditAboutUsSection = ({
  setMessage
}: {
  setMessage: (msg: { type: 'success' | 'error'; text: string } | null) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [data, setData] = useState<AboutUsContent | null>(null);
  const [form, setForm] = useState(defaultAboutUs);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && !data && !loading) {
      fetchData();
    }
  }, [isOpen]);

  const fetchData = async () => {
    setLoading(true);
    const { data: result, error } = await supabase
      .from('about_us_content')
      .select('*')
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching about us:', error);
      setLoading(false);
      return;
    }

    if (result) {
      setData(result);
      setForm({
        home_subtitle: result.home_subtitle,
        home_subtitle_en: result.home_subtitle_en || defaultAboutUs.home_subtitle_en,
        home_title: result.home_title,
        home_title_en: result.home_title_en || defaultAboutUs.home_title_en,
        home_description_1: result.home_description_1,
        home_description_1_en: result.home_description_1_en || defaultAboutUs.home_description_1_en,
        home_description_2: result.home_description_2,
        home_description_2_en: result.home_description_2_en || defaultAboutUs.home_description_2_en,
        home_button_text: result.home_button_text,
        home_button_text_en: result.home_button_text_en || defaultAboutUs.home_button_text_en,
        page_subtitle: result.page_subtitle,
        page_subtitle_en: result.page_subtitle_en || defaultAboutUs.page_subtitle_en,
        page_title: result.page_title,
        page_title_en: result.page_title_en || defaultAboutUs.page_title_en,
        page_description_1: result.page_description_1,
        page_description_1_en: result.page_description_1_en || defaultAboutUs.page_description_1_en,
        page_description_2: result.page_description_2,
        page_description_2_en: result.page_description_2_en || defaultAboutUs.page_description_2_en,
        page_description_3: result.page_description_3,
        page_description_3_en: result.page_description_3_en || defaultAboutUs.page_description_3_en,
        image_url: result.image_url,
        image_position_x: result.image_position_x,
        image_position_y: result.image_position_y,
      });
      setPreviewImage(result.image_url);
    }
    setLoading(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const localUrl = URL.createObjectURL(file);
    setPreviewImage(localUrl);
    setUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `about-${Date.now()}.${fileExt}`;
      const filePath = `about/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        setMessage({ type: 'error', text: `Upload failed: ${uploadError.message}` });
        setUploading(false);
        return;
      }

      const { data: urlData } = supabase.storage.from('images').getPublicUrl(filePath);
      updateField('image_url', urlData.publicUrl);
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
      if (data?.id) {
        const { error } = await supabase
          .from('about_us_content')
          .update({ ...form, updated_at: new Date().toISOString() })
          .eq('id', data.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('about_us_content').insert({ ...form });
        if (error) throw error;
      }
      setMessage({ type: 'success', text: 'About Us section saved successfully!' });
      await fetchData();
    } catch (err: any) {
      setMessage({ type: 'error', text: `Failed to save: ${err.message}` });
    }

    setSaving(false);
    setTimeout(() => setMessage(null), 4000);
  };

  const updateField = (field: keyof typeof defaultAboutUs, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value as never }));
  };

  const displayImage = previewImage || form.image_url;

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl border border-charcoal/10 overflow-hidden mt-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-5 hover:bg-charcoal/[0.02] transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gold/20 flex items-center justify-center">
            <User className="w-5 h-5 text-charcoal/70" />
          </div>
          <div className="text-left">
            <h3 className="font-serif text-lg text-charcoal">About Us Section & Page</h3>
            <p className="text-charcoal/50 text-xs font-sans">
              Edit the text and image for the homepage and about page
            </p>
          </div>
        </div>
        {isOpen ? <ChevronUp className="w-5 h-5 text-charcoal/40" /> : <ChevronDown className="w-5 h-5 text-charcoal/40" />}
      </button>

      {isOpen && (
        <div className="border-t border-charcoal/10 p-5 space-y-6 animate-fade-in">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 text-charcoal/40 animate-spin" />
              <span className="ml-2 text-charcoal/50 text-sm font-sans">Loading...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                <div>
                  <h4 className="font-serif text-base text-charcoal border-b border-charcoal/10 pb-2 mb-4">
                    Homepage Texts
                  </h4>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">Subtitle (ES)</label>
                        <input value={form.home_subtitle} onChange={(e) => updateField('home_subtitle', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-charcoal/15 text-sm" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">Subtitle (EN)</label>
                        <input value={form.home_subtitle_en} onChange={(e) => updateField('home_subtitle_en', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-charcoal/15 text-sm" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">Title (ES)</label>
                        <input value={form.home_title} onChange={(e) => updateField('home_title', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-charcoal/15 text-sm" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">Title (EN)</label>
                        <input value={form.home_title_en} onChange={(e) => updateField('home_title_en', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-charcoal/15 text-sm" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">Desc 1 (ES)</label>
                        <textarea rows={3} value={form.home_description_1} onChange={(e) => updateField('home_description_1', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-charcoal/15 text-sm resize-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">Desc 1 (EN)</label>
                        <textarea rows={3} value={form.home_description_1_en} onChange={(e) => updateField('home_description_1_en', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-charcoal/15 text-sm resize-none" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">Desc 2 (ES)</label>
                        <textarea rows={2} value={form.home_description_2} onChange={(e) => updateField('home_description_2', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-charcoal/15 text-sm resize-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">Desc 2 (EN)</label>
                        <textarea rows={2} value={form.home_description_2_en} onChange={(e) => updateField('home_description_2_en', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-charcoal/15 text-sm resize-none" />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-serif text-base text-charcoal border-b border-charcoal/10 pb-2 mb-4">
                    About Page Texts
                  </h4>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">Title (ES)</label>
                        <input value={form.page_title} onChange={(e) => updateField('page_title', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-charcoal/15 text-sm" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">Title (EN)</label>
                        <input value={form.page_title_en} onChange={(e) => updateField('page_title_en', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-charcoal/15 text-sm" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">Desc 1 (ES)</label>
                        <textarea rows={2} value={form.page_description_1} onChange={(e) => updateField('page_description_1', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-charcoal/15 text-sm resize-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">Desc 1 (EN)</label>
                        <textarea rows={2} value={form.page_description_1_en} onChange={(e) => updateField('page_description_1_en', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-charcoal/15 text-sm resize-none" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">Desc 2 (ES)</label>
                        <textarea rows={2} value={form.page_description_2} onChange={(e) => updateField('page_description_2', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-charcoal/15 text-sm resize-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">Desc 2 (EN)</label>
                        <textarea rows={2} value={form.page_description_2_en} onChange={(e) => updateField('page_description_2_en', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-charcoal/15 text-sm resize-none" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">Desc 3 (ES)</label>
                        <textarea rows={2} value={form.page_description_3} onChange={(e) => updateField('page_description_3', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-charcoal/15 text-sm resize-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-charcoal mb-1.5 font-sans">Desc 3 (EN)</label>
                        <textarea rows={2} value={form.page_description_3_en} onChange={(e) => updateField('page_description_3_en', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-charcoal/15 text-sm resize-none" />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-serif text-base text-charcoal border-b border-charcoal/10 pb-2 mb-4">
                    Shared Image & Position
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading} className="flex items-center gap-2 px-4 py-2.5 bg-charcoal/5 hover:bg-charcoal/10 text-charcoal text-sm rounded-lg transition-colors">
                          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                          Upload Image
                        </button>
                        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                      </div>
                      <div className="mt-2">
                        <input type="text" value={form.image_url} onChange={(e) => { updateField('image_url', e.target.value); setPreviewImage(e.target.value); }} placeholder="Or paste image URL here..." className="w-full px-3 py-2 rounded-lg border border-charcoal/10 bg-charcoal/[0.02] text-sm" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="text-sm font-sans">Horizontal Pos</label>
                        <span className="text-xs bg-charcoal/5 px-2 py-0.5 rounded">{form.image_position_x}%</span>
                      </div>
                      <input type="range" min="0" max="100" value={form.image_position_x} onChange={(e) => updateField('image_position_x', parseInt(e.target.value))} className="w-full h-2 accent-charcoal" />
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="text-sm font-sans">Vertical Pos</label>
                        <span className="text-xs bg-charcoal/5 px-2 py-0.5 rounded">{form.image_position_y}%</span>
                      </div>
                      <input type="range" min="0" max="100" value={form.image_position_y} onChange={(e) => updateField('image_position_y', parseInt(e.target.value))} className="w-full h-2 accent-charcoal" />
                    </div>
                  </div>
                </div>

                <button onClick={handleSave} disabled={saving} className="w-full flex justify-center gap-2 px-4 py-3 bg-charcoal text-cream rounded-lg text-sm mt-4">
                  {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Changes</>}
                </button>
              </div>

              {/* Live Preview */}
              <div className="space-y-3">
                <h4 className="font-serif text-base text-charcoal border-b border-charcoal/10 pb-2">Live Preview Image</h4>
                <div className="relative rounded-xl overflow-hidden border border-charcoal/10 shadow-lg aspect-[4/5] max-w-[400px] mx-auto">
                  {displayImage ? (
                    <img src={displayImage} alt="Preview" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: `${form.image_position_x}% ${form.image_position_y}%` }} />
                  ) : (
                    <div className="absolute inset-0 bg-charcoal/10 flex items-center justify-center">
                      <ImageIcon className="w-10 h-10 text-charcoal/20" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
