import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { Plus, Pencil, Trash2, Save, X, Phone, Upload, ImagePlus, ChevronDown, ChevronUp } from 'lucide-react';

type ServiceCard = {
  id: string;
  title_es: string;
  title_en: string;
  subtitle_es: string;
  subtitle_en: string;
  photo_url: string;
  display_order: number;
};

type FormData = {
  title_es: string;
  title_en: string;
  subtitle_es: string;
  subtitle_en: string;
  photo_url: string;
};

const emptyForm: FormData = {
  title_es: '',
  title_en: '',
  subtitle_es: '',
  subtitle_en: '',
  photo_url: '',
};

const ReservationManager = () => {
  const [services, setServices] = useState<ServiceCard[]>([]);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [savedWhatsapp, setSavedWhatsapp] = useState('');
  const [settingsId, setSettingsId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingWhatsapp, setSavingWhatsapp] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newForm, setNewForm] = useState<FormData>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<FormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [uploadingNew, setUploadingNew] = useState(false);
  const [uploadingEdit, setUploadingEdit] = useState(false);
  const newPhotoRef = useRef<HTMLInputElement>(null);
  const editPhotoRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = async () => {
    setLoading(true);
    // Fetch services
    const { data: servicesData } = await supabase
      .from('reservation_services')
      .select('*')
      .order('display_order', { ascending: true });
    if (servicesData) setServices(servicesData);

    // Fetch settings
    const { data: settingsData } = await supabase
      .from('reservation_settings')
      .select('*')
      .limit(1)
      .single();
    if (settingsData) {
      setWhatsappNumber(settingsData.whatsapp_number || '');
      setSavedWhatsapp(settingsData.whatsapp_number || '');
      setSettingsId(settingsData.id);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveWhatsapp = async () => {
    setSavingWhatsapp(true);
    if (settingsId) {
      const { error } = await supabase
        .from('reservation_settings')
        .update({ whatsapp_number: whatsappNumber, updated_at: new Date().toISOString() })
        .eq('id', settingsId);
      if (error) {
        showToast('Error saving WhatsApp number', 'error');
      } else {
        setSavedWhatsapp(whatsappNumber);
        showToast('WhatsApp number saved!');
      }
    } else {
      const { error } = await supabase
        .from('reservation_settings')
        .insert({ whatsapp_number: whatsappNumber });
      if (error) {
        showToast('Error saving WhatsApp number', 'error');
      } else {
        setSavedWhatsapp(whatsappNumber);
        showToast('WhatsApp number saved!');
        fetchData();
      }
    }
    setSavingWhatsapp(false);
  };

  const uploadPhoto = async (file: File, bucket = 'reservation-photos'): Promise<string | null> => {
    const ext = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from(bucket).upload(fileName, file, { upsert: true });
    if (error) {
      // Try creating bucket first, then retry
      await supabase.storage.createBucket(bucket, { public: true });
      const { error: retryError } = await supabase.storage.from(bucket).upload(fileName, file, { upsert: true });
      if (retryError) return null;
    }
    const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
    return data?.publicUrl || null;
  };

  const handleNewPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingNew(true);
    const url = await uploadPhoto(file);
    if (url) setNewForm((p) => ({ ...p, photo_url: url }));
    else showToast('Error uploading photo', 'error');
    setUploadingNew(false);
  };

  const handleEditPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingEdit(true);
    const url = await uploadPhoto(file);
    if (url) setEditForm((p) => ({ ...p, photo_url: url }));
    else showToast('Error uploading photo', 'error');
    setUploadingEdit(false);
  };

  const handleAddService = async () => {
    if (!newForm.title_es.trim()) {
      showToast('Please enter at least a Spanish title', 'error');
      return;
    }
    setSaving(true);
    const nextOrder = services.length > 0 ? Math.max(...services.map((s) => s.display_order)) + 1 : 0;
    const { error } = await supabase.from('reservation_services').insert({
      ...newForm,
      display_order: nextOrder,
    });
    if (error) {
      showToast('Error adding service', 'error');
    } else {
      showToast('Service added!');
      setNewForm(emptyForm);
      setShowAddForm(false);
      fetchData();
    }
    setSaving(false);
  };

  const startEdit = (service: ServiceCard) => {
    setEditingId(service.id);
    setEditForm({
      title_es: service.title_es,
      title_en: service.title_en,
      subtitle_es: service.subtitle_es,
      subtitle_en: service.subtitle_en,
      photo_url: service.photo_url,
    });
  };

  const handleUpdateService = async () => {
    if (!editingId) return;
    if (!editForm.title_es.trim()) {
      showToast('Please enter at least a Spanish title', 'error');
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from('reservation_services')
      .update(editForm)
      .eq('id', editingId);
    if (error) {
      showToast('Error updating service', 'error');
    } else {
      showToast('Service updated!');
      setEditingId(null);
      fetchData();
    }
    setSaving(false);
  };

  const handleDeleteService = async (id: string) => {
    if (!window.confirm('Delete this service card?')) return;
    const { error } = await supabase.from('reservation_services').delete().eq('id', id);
    if (error) {
      showToast('Error deleting service', 'error');
    } else {
      showToast('Service deleted!');
      fetchData();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin w-8 h-8 border-2 border-charcoal/20 border-t-charcoal rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-6 right-6 z-[200] px-5 py-3 rounded-xl shadow-lg text-sm font-sans text-white transition-all duration-300 ${
            toast.type === 'success' ? 'bg-green-600' : 'bg-red-500'
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Page Header */}
      <div>
        <h2 className="font-serif text-2xl md:text-3xl text-charcoal">Reservation Manager</h2>
        <p className="text-charcoal/60 mt-1 font-sans text-sm">
          Manage service cards and WhatsApp booking settings
        </p>
      </div>

      {/* WhatsApp Number */}
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl border border-charcoal/10 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
            <Phone className="w-4 h-4 text-green-600" />
          </div>
          <h3 className="font-serif text-lg text-charcoal">WhatsApp Number</h3>
        </div>
        <p className="text-xs text-charcoal/50 font-sans mb-3">
          Enter your WhatsApp number with country code (e.g. +1234567890). This is where bookings will be sent.
        </p>
        <div className="flex gap-3">
          <input
            type="tel"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="+1 (234) 567-8900"
            className="flex-1 px-4 py-2.5 rounded-xl border border-charcoal/20 bg-white focus:outline-none focus:ring-2 focus:ring-charcoal/20 font-sans text-sm text-charcoal"
          />
          <button
            onClick={handleSaveWhatsapp}
            disabled={savingWhatsapp || whatsappNumber === savedWhatsapp}
            className="px-5 py-2.5 bg-charcoal text-cream rounded-xl font-sans text-sm font-medium hover:bg-charcoal/90 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
        </div>
        {savedWhatsapp && (
          <p className="text-xs text-green-600 mt-2 font-sans">✓ Saved: {savedWhatsapp}</p>
        )}
      </div>

      {/* Service Cards Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif text-xl text-charcoal">Service Cards</h3>
          <button
            onClick={() => { setShowAddForm(!showAddForm); setNewForm(emptyForm); }}
            className="flex items-center gap-2 px-4 py-2 bg-charcoal text-cream rounded-xl font-sans text-sm font-medium hover:bg-charcoal/90 transition-colors"
          >
            {showAddForm ? <><X className="w-4 h-4" /> Cancel</> : <><Plus className="w-4 h-4" /> Add Service</>}
          </button>
        </div>

        {/* Add Form */}
        {showAddForm && (
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl border border-charcoal/10 p-6 shadow-sm mb-4 space-y-4">
            <h4 className="font-serif text-base text-charcoal border-b border-charcoal/10 pb-2">New Service Card</h4>

            {/* Photo Upload */}
            <div>
              <label className="block text-xs text-charcoal/60 font-sans uppercase tracking-wider mb-2">Photo</label>
              <div
                className="relative w-full h-40 rounded-xl border-2 border-dashed border-charcoal/20 bg-offwhite flex items-center justify-center cursor-pointer hover:border-charcoal/40 transition-colors overflow-hidden"
                onClick={() => newPhotoRef.current?.click()}
              >
                {newForm.photo_url ? (
                  <img src={newForm.photo_url} alt="preview" className="w-full h-full object-cover rounded-xl" />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-charcoal/40">
                    {uploadingNew ? (
                      <div className="animate-spin w-6 h-6 border-2 border-charcoal/20 border-t-charcoal rounded-full" />
                    ) : (
                      <>
                        <ImagePlus className="w-8 h-8" />
                        <span className="text-xs font-sans">Click to upload photo</span>
                      </>
                    )}
                  </div>
                )}
              </div>
              <input ref={newPhotoRef} type="file" accept="image/*" className="hidden" onChange={handleNewPhotoChange} />
              {newForm.photo_url && (
                <button
                  onClick={() => setNewForm((p) => ({ ...p, photo_url: '' }))}
                  className="mt-1 text-xs text-red-500 hover:underline font-sans"
                >
                  Remove photo
                </button>
              )}
            </div>

            {/* Bilingual Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-charcoal/60 font-sans uppercase tracking-wider mb-1">Title (Spanish) *</label>
                <input
                  type="text"
                  value={newForm.title_es}
                  onChange={(e) => setNewForm((p) => ({ ...p, title_es: e.target.value }))}
                  placeholder="Título en español"
                  className="w-full px-3 py-2 rounded-xl border border-charcoal/20 bg-white focus:outline-none focus:ring-2 focus:ring-charcoal/20 font-sans text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-charcoal/60 font-sans uppercase tracking-wider mb-1">Title (English) *</label>
                <input
                  type="text"
                  value={newForm.title_en}
                  onChange={(e) => setNewForm((p) => ({ ...p, title_en: e.target.value }))}
                  placeholder="Title in English"
                  className="w-full px-3 py-2 rounded-xl border border-charcoal/20 bg-white focus:outline-none focus:ring-2 focus:ring-charcoal/20 font-sans text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-charcoal/60 font-sans uppercase tracking-wider mb-1">Subtitle (Spanish)</label>
                <textarea
                  value={newForm.subtitle_es}
                  onChange={(e) => setNewForm((p) => ({ ...p, subtitle_es: e.target.value }))}
                  placeholder="Subtítulo en español"
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl border border-charcoal/20 bg-white focus:outline-none focus:ring-2 focus:ring-charcoal/20 font-sans text-sm resize-none"
                />
              </div>
              <div>
                <label className="block text-xs text-charcoal/60 font-sans uppercase tracking-wider mb-1">Subtitle (English)</label>
                <textarea
                  value={newForm.subtitle_en}
                  onChange={(e) => setNewForm((p) => ({ ...p, subtitle_en: e.target.value }))}
                  placeholder="Subtitle in English"
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl border border-charcoal/20 bg-white focus:outline-none focus:ring-2 focus:ring-charcoal/20 font-sans text-sm resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleAddService}
                disabled={saving || uploadingNew}
                className="flex items-center gap-2 px-6 py-2.5 bg-charcoal text-cream rounded-xl font-sans text-sm font-medium hover:bg-charcoal/90 transition-colors disabled:opacity-50"
              >
                {saving ? <div className="animate-spin w-4 h-4 border-2 border-cream/30 border-t-cream rounded-full" /> : <Save className="w-4 h-4" />}
                Save Service
              </button>
            </div>
          </div>
        )}

        {/* Services List */}
        {services.length === 0 ? (
          <div className="bg-white/40 rounded-2xl border border-charcoal/10 p-10 text-center">
            <ImagePlus className="w-10 h-10 text-charcoal/20 mx-auto mb-3" />
            <p className="text-charcoal/50 font-sans text-sm">No service cards yet. Click "Add Service" to create one.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {services.map((service) => (
              <div key={service.id} className="bg-white/70 backdrop-blur-sm rounded-2xl border border-charcoal/10 p-4 shadow-sm">
                {editingId === service.id ? (
                  /* Edit Mode */
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-serif text-base text-charcoal">Editing Card</h4>
                      <button onClick={() => setEditingId(null)} className="text-charcoal/40 hover:text-charcoal">
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Edit Photo */}
                    <div
                      className="relative w-full h-36 rounded-xl border-2 border-dashed border-charcoal/20 bg-offwhite flex items-center justify-center cursor-pointer hover:border-charcoal/40 transition-colors overflow-hidden"
                      onClick={() => editPhotoRef.current?.click()}
                    >
                      {editForm.photo_url ? (
                        <img src={editForm.photo_url} alt="preview" className="w-full h-full object-cover rounded-xl" />
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-charcoal/40">
                          {uploadingEdit ? (
                            <div className="animate-spin w-6 h-6 border-2 border-charcoal/20 border-t-charcoal rounded-full" />
                          ) : (
                            <>
                              <Upload className="w-6 h-6" />
                              <span className="text-xs font-sans">Click to change photo</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                    <input ref={editPhotoRef} type="file" accept="image/*" className="hidden" onChange={handleEditPhotoChange} />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-charcoal/60 font-sans uppercase tracking-wider mb-1">Title (ES)</label>
                        <input type="text" value={editForm.title_es} onChange={(e) => setEditForm((p) => ({ ...p, title_es: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-charcoal/20 bg-white focus:outline-none focus:ring-2 focus:ring-charcoal/20 font-sans text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs text-charcoal/60 font-sans uppercase tracking-wider mb-1">Title (EN)</label>
                        <input type="text" value={editForm.title_en} onChange={(e) => setEditForm((p) => ({ ...p, title_en: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-charcoal/20 bg-white focus:outline-none focus:ring-2 focus:ring-charcoal/20 font-sans text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs text-charcoal/60 font-sans uppercase tracking-wider mb-1">Subtitle (ES)</label>
                        <textarea value={editForm.subtitle_es} onChange={(e) => setEditForm((p) => ({ ...p, subtitle_es: e.target.value }))} rows={2} className="w-full px-3 py-2 rounded-xl border border-charcoal/20 bg-white focus:outline-none focus:ring-2 focus:ring-charcoal/20 font-sans text-sm resize-none" />
                      </div>
                      <div>
                        <label className="block text-xs text-charcoal/60 font-sans uppercase tracking-wider mb-1">Subtitle (EN)</label>
                        <textarea value={editForm.subtitle_en} onChange={(e) => setEditForm((p) => ({ ...p, subtitle_en: e.target.value }))} rows={2} className="w-full px-3 py-2 rounded-xl border border-charcoal/20 bg-white focus:outline-none focus:ring-2 focus:ring-charcoal/20 font-sans text-sm resize-none" />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button onClick={() => setEditingId(null)} className="px-4 py-2 rounded-xl border border-charcoal/20 text-charcoal/70 text-sm font-sans hover:bg-charcoal/5 transition-colors">
                        Cancel
                      </button>
                      <button
                        onClick={handleUpdateService}
                        disabled={saving || uploadingEdit}
                        className="flex items-center gap-2 px-5 py-2 bg-charcoal text-cream rounded-xl font-sans text-sm font-medium hover:bg-charcoal/90 transition-colors disabled:opacity-50"
                      >
                        {saving ? <div className="animate-spin w-4 h-4 border-2 border-cream/30 border-t-cream rounded-full" /> : <Save className="w-4 h-4" />}
                        Update
                      </button>
                    </div>
                  </div>
                ) : (
                  /* View Mode */
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-offwhite flex-shrink-0 border border-charcoal/10">
                      {service.photo_url ? (
                        <img src={service.photo_url} alt={service.title_es} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImagePlus className="w-5 h-5 text-charcoal/20" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-base text-charcoal truncate">{service.title_es}</p>
                      <p className="text-xs text-charcoal/40 font-sans truncate">{service.title_en}</p>
                      {service.subtitle_es && (
                        <p className="text-xs text-charcoal/60 font-sans mt-0.5 line-clamp-1">{service.subtitle_es}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => startEdit(service)}
                        className="p-2 rounded-lg text-charcoal/50 hover:text-charcoal hover:bg-charcoal/5 transition-colors"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteService(service.id)}
                        className="p-2 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReservationManager;
