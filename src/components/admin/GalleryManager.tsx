import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Upload,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Star,
  Loader2,
  Image as ImageIcon,
  Video,
  AlertCircle,
  CheckCircle,
  FolderOpen,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────
type Category = {
  id: string;
  name_es: string;
  name_en: string;
  subtitle_es: string;
  subtitle_en: string;
  sort_order: number;
};

type GalleryItem = {
  id: string;
  title: string;
  public_url: string;
  storage_path: string;
  media_type: string;
  category_id: string | null;
  is_featured: boolean;
  featured_title_es: string | null;
  featured_title_en: string | null;
  featured_description_es: string | null;
  featured_description_en: string | null;
  created_at: string;
};

type SelectedFile = {
  file: File;
  preview: string;
  category_id: string;
  is_featured: boolean;
  featured_title_es: string;
  featured_title_en: string;
  featured_description_es: string;
  featured_description_en: string;
};

type UploadProgress = {
  fileIndex: number;
  percent: number;
  total: number;
  status: 'uploading' | 'done' | 'error';
};

type NewCatForm = {
  name_es: string;
  name_en: string;
  subtitle_es: string;
  subtitle_en: string;
};

// ─────────────────────────────────────────────────────────────
// Toast
// ─────────────────────────────────────────────────────────────
const Toast = ({
  msg,
  onClose,
}: {
  msg: { type: 'success' | 'error'; text: string };
  onClose: () => void;
}) => (
  <div
    className={`fixed bottom-6 right-6 z-[200] flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-sans animate-fade-in ${
      msg.type === 'success'
        ? 'bg-green-50 border border-green-200 text-green-700'
        : 'bg-red-50 border border-red-200 text-red-700'
    }`}
  >
    {msg.type === 'success' ? (
      <CheckCircle className="w-4 h-4 flex-shrink-0" />
    ) : (
      <AlertCircle className="w-4 h-4 flex-shrink-0" />
    )}
    {msg.text}
    <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100">
      <X className="w-3.5 h-3.5" />
    </button>
  </div>
);

// ─────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────
const GalleryManager = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingGallery, setLoadingGallery] = useState(true);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Category panel collapsed state
  const [catPanelOpen, setCatPanelOpen] = useState(false);

  // Category edit state
  const emptyNewCat: NewCatForm = { name_es: '', name_en: '', subtitle_es: '', subtitle_en: '' };
  const [newCat, setNewCat] = useState<NewCatForm>(emptyNewCat);
  const [addingCat, setAddingCat] = useState(false);
  const [savingCat, setSavingCat] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatValues, setEditingCatValues] = useState<NewCatForm>(emptyNewCat);

  // Upload modal state
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  // ── Fetch ──────────────────────────────────────────────────
  const fetchCategories = useCallback(async () => {
    setLoadingCats(true);
    const { data, error } = await supabase
      .from('gallery_categories')
      .select('*')
      .order('sort_order', { ascending: true });
    if (!error && data) setCategories(data as Category[]);
    setLoadingCats(false);
  }, []);

  const fetchGallery = useCallback(async () => {
    setLoadingGallery(true);
    const { data, error } = await supabase
      .from('gallery')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) setGallery(data as GalleryItem[]);
    setLoadingGallery(false);
  }, []);

  useEffect(() => {
    fetchCategories();
    fetchGallery();
  }, [fetchCategories, fetchGallery]);

  // ── Category CRUD ──────────────────────────────────────────
  const handleAddCategory = async () => {
    if (!newCat.name_es.trim() || !newCat.name_en.trim()) return;
    setSavingCat(true);
    const { error } = await supabase.from('gallery_categories').insert({
      name_es: newCat.name_es.trim(),
      name_en: newCat.name_en.trim(),
      subtitle_es: newCat.subtitle_es.trim(),
      subtitle_en: newCat.subtitle_en.trim(),
      sort_order: categories.length,
    });
    if (error) {
      showToast('error', `Failed to add category: ${error.message}`);
    } else {
      showToast('success', 'Category added!');
      setNewCat(emptyNewCat);
      setAddingCat(false);
      await fetchCategories();
    }
    setSavingCat(false);
  };

  const handleSaveEditCat = async (id: string) => {
    if (!editingCatValues.name_es.trim() || !editingCatValues.name_en.trim()) return;
    setSavingCat(true);
    const { error } = await supabase
      .from('gallery_categories')
      .update({
        name_es: editingCatValues.name_es.trim(),
        name_en: editingCatValues.name_en.trim(),
        subtitle_es: editingCatValues.subtitle_es.trim(),
        subtitle_en: editingCatValues.subtitle_en.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);
    if (error) {
      showToast('error', `Failed to update: ${error.message}`);
    } else {
      showToast('success', 'Category updated!');
      setEditingCatId(null);
      await fetchCategories();
    }
    setSavingCat(false);
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Delete this category? Photos will become uncategorized.')) return;
    const { error } = await supabase.from('gallery_categories').delete().eq('id', id);
    if (error) {
      showToast('error', `Failed to delete: ${error.message}`);
    } else {
      showToast('success', 'Category deleted!');
      await fetchCategories();
    }
  };

  // ── Select files for upload ────────────────────────────────
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const mapped: SelectedFile[] = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      category_id: categories[0]?.id || '',
      is_featured: false,
      featured_title_es: '',
      featured_title_en: '',
      featured_description_es: '',
      featured_description_en: '',
    }));
    setSelectedFiles((prev) => [...prev, ...mapped]);
    e.target.value = '';
  };

  const updateSelectedFile = (index: number, updates: Partial<SelectedFile>) => {
    setSelectedFiles((prev) =>
      prev.map((sf, i) => (i === index ? { ...sf, ...updates } : sf))
    );
  };

  const removeSelectedFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // ── Upload ─────────────────────────────────────────────────
  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;
    setUploading(true);

    for (let i = 0; i < selectedFiles.length; i++) {
      const sf = selectedFiles[i];
      const ext = sf.file.name.split('.').pop();
      const fileName = `gallery-${Date.now()}-${i}.${ext}`;
      const filePath = `gallery/${fileName}`;

      setUploadProgress({ fileIndex: i, percent: 10, total: selectedFiles.length, status: 'uploading' });

      try {
        await new Promise<void>((resolve, reject) => {
          supabase.storage
            .from('gallery')
            .upload(filePath, sf.file, { upsert: true })
            .then(async ({ error: uploadError }) => {
              if (uploadError) { reject(uploadError); return; }

              setUploadProgress({ fileIndex: i, percent: 70, total: selectedFiles.length, status: 'uploading' });

              const { data: urlData } = supabase.storage.from('gallery').getPublicUrl(filePath);

              const { error: dbError } = await supabase.from('gallery').insert({
                title: sf.file.name.replace(/\.[^/.]+$/, ''),
                public_url: urlData.publicUrl,
                storage_path: filePath,
                media_type: sf.file.type.startsWith('video') ? 'video' : 'image',
                image_url: urlData.publicUrl,
                category_id: sf.category_id || null,
                is_featured: sf.is_featured,
                featured_title_es: sf.is_featured ? sf.featured_title_es : null,
                featured_title_en: sf.is_featured ? sf.featured_title_en : null,
                featured_description_es: sf.is_featured ? sf.featured_description_es : null,
                featured_description_en: sf.is_featured ? sf.featured_description_en : null,
              });

              if (dbError) { reject(dbError); return; }

              setUploadProgress({ fileIndex: i, percent: 100, total: selectedFiles.length, status: 'done' });
              resolve();
            })
            .catch(reject);
        });
      } catch (err: any) {
        showToast('error', `Failed to upload ${sf.file.name}: ${err.message}`);
        await new Promise((r) => setTimeout(r, 600));
      }
    }

    setUploading(false);
    setUploadProgress(null);
    setSelectedFiles([]);
    setUploadOpen(false);
    showToast('success', 'Upload complete!');
    await fetchGallery();
  };

  // ── Gallery item actions ───────────────────────────────────
  const toggleFeatured = async (item: GalleryItem) => {
    const { error } = await supabase
      .from('gallery')
      .update({ is_featured: !item.is_featured, updated_at: new Date().toISOString() })
      .eq('id', item.id);
    if (!error) {
      setGallery((prev) =>
        prev.map((g) => (g.id === item.id ? { ...g, is_featured: !item.is_featured } : g))
      );
    }
  };

  const deleteGalleryItem = async (item: GalleryItem) => {
    if (!confirm('Delete this image permanently?')) return;
    if (item.storage_path) {
      await supabase.storage.from('gallery').remove([item.storage_path]);
    }
    const { error } = await supabase.from('gallery').delete().eq('id', item.id);
    if (!error) {
      setGallery((prev) => prev.filter((g) => g.id !== item.id));
      showToast('success', 'Deleted!');
    } else {
      showToast('error', `Failed: ${error.message}`);
    }
  };

  const filteredGallery =
    filterCategory === 'all'
      ? gallery
      : filterCategory === 'featured'
      ? gallery.filter((g) => g.is_featured)
      : gallery.filter((g) => g.category_id === filterCategory);

  // ── Input style ────────────────────────────────────────────
  const inputCls = 'w-full px-3 py-2 rounded-lg border border-charcoal/15 bg-white text-charcoal text-sm font-sans focus:outline-none focus:ring-2 focus:ring-charcoal/15 transition-all';
  const inputSmCls = 'px-2.5 py-1.5 rounded-lg border border-charcoal/15 bg-white text-charcoal text-xs font-sans focus:outline-none focus:ring-2 focus:ring-charcoal/15 transition-all';

  // ─────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}

      {/* ── Upload Media Modal ─────────────────────────────── */}
      {uploadOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-charcoal/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">

            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-charcoal/10">
              <div>
                <h3 className="font-serif text-xl text-charcoal">Upload Media</h3>
                <p className="text-charcoal/50 text-xs font-sans mt-0.5">
                  Select images or videos, assign categories and featured info
                </p>
              </div>
              {!uploading && (
                <button
                  onClick={() => { setUploadOpen(false); setSelectedFiles([]); }}
                  className="p-2 rounded-lg hover:bg-charcoal/5 text-charcoal/50 hover:text-charcoal transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">

              {/* Drop / Select Area */}
              {!uploading && (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-charcoal/20 rounded-xl p-8 text-center cursor-pointer hover:border-charcoal/40 hover:bg-charcoal/[0.02] transition-all group"
                >
                  <Upload className="w-10 h-10 text-charcoal/30 mx-auto mb-3 group-hover:text-charcoal/50 transition-colors" />
                  <p className="text-charcoal font-sans font-medium text-sm">
                    Click to select photos or videos
                  </p>
                  <p className="text-charcoal/40 text-xs font-sans mt-1">
                    Supports JPG, PNG, WebP, MP4, MOV — multiple files allowed
                  </p>
                  <input ref={fileInputRef} type="file" accept="image/*,video/*" multiple onChange={handleFileSelect} className="hidden" />
                </div>
              )}

              {/* Upload Progress */}
              {uploading && uploadProgress && (
                <div className="space-y-4 py-4">
                  <div className="flex items-center justify-between">
                    <p className="font-sans text-sm text-charcoal font-medium">
                      Uploading file {uploadProgress.fileIndex + 1} of {uploadProgress.total}...
                    </p>
                    <span className="text-charcoal/60 text-sm font-sans font-semibold">
                      {uploadProgress.percent}%
                    </span>
                  </div>
                  <div className="w-full h-4 bg-charcoal/10 rounded-full overflow-hidden shadow-inner">
                    <div
                      className="h-full bg-gradient-to-r from-blush to-charcoal rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${uploadProgress.percent}%` }}
                    />
                  </div>
                  <p className="text-charcoal/40 text-xs font-sans text-center">
                    Please wait, do not close this window...
                  </p>
                </div>
              )}

              {/* Selected Files */}
              {selectedFiles.length > 0 && !uploading && (
                <div className="space-y-4">
                  <h4 className="font-serif text-base text-charcoal border-b border-charcoal/10 pb-2">
                    Selected Media ({selectedFiles.length})
                  </h4>
                  {selectedFiles.map((sf, idx) => (
                    <div key={idx} className="flex gap-4 p-4 bg-offwhite rounded-xl border border-charcoal/10">

                      {/* Preview */}
                      <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 bg-charcoal/10">
                        {sf.file.type.startsWith('video') ? (
                          <div className="w-full h-full flex items-center justify-center">
                            <Video className="w-8 h-8 text-charcoal/40" />
                          </div>
                        ) : (
                          <img src={sf.preview} alt="" className="w-full h-full object-cover" />
                        )}
                      </div>

                      {/* Controls */}
                      <div className="flex-1 space-y-2.5 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm text-charcoal font-sans font-medium truncate">{sf.file.name}</p>
                          <button onClick={() => removeSelectedFile(idx)} className="p-1 rounded hover:bg-red-50 text-charcoal/40 hover:text-red-500 flex-shrink-0 transition-colors">
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex gap-2 flex-wrap items-center">
                          {/* Category Select */}
                          <select
                            value={sf.category_id}
                            onChange={(e) => updateSelectedFile(idx, { category_id: e.target.value })}
                            className="flex-1 min-w-[160px] px-3 py-1.5 rounded-lg border border-charcoal/15 bg-white text-charcoal text-xs font-sans focus:outline-none focus:ring-2 focus:ring-charcoal/15 transition-all"
                          >
                            <option value="">— No Category —</option>
                            {categories.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.name_en} / {cat.name_es}
                              </option>
                            ))}
                          </select>

                          {/* Featured Toggle */}
                          <button
                            onClick={() => updateSelectedFile(idx, { is_featured: !sf.is_featured })}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-sans transition-all whitespace-nowrap ${
                              sf.is_featured
                                ? 'bg-amber-50 border-amber-300 text-amber-700'
                                : 'bg-white border-charcoal/15 text-charcoal/60 hover:border-charcoal/30'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${sf.is_featured ? 'fill-amber-400 text-amber-400' : ''}`} />
                            {sf.is_featured ? 'Featured ⭐' : 'Set Featured'}
                          </button>
                        </div>

                        {/* Featured Fields */}
                        {sf.is_featured && (
                          <div className="grid grid-cols-2 gap-2 pt-1">
                            <input type="text" placeholder="Title (Spanish)" value={sf.featured_title_es}
                              onChange={(e) => updateSelectedFile(idx, { featured_title_es: e.target.value })}
                              className={inputSmCls} />
                            <input type="text" placeholder="Title (English)" value={sf.featured_title_en}
                              onChange={(e) => updateSelectedFile(idx, { featured_title_en: e.target.value })}
                              className={inputSmCls} />
                            <input type="text" placeholder="Description (Spanish)" value={sf.featured_description_es}
                              onChange={(e) => updateSelectedFile(idx, { featured_description_es: e.target.value })}
                              className={inputSmCls} />
                            <input type="text" placeholder="Description (English)" value={sf.featured_description_en}
                              onChange={(e) => updateSelectedFile(idx, { featured_description_en: e.target.value })}
                              className={inputSmCls} />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            {!uploading && (
              <div className="px-6 py-4 border-t border-charcoal/10 flex items-center justify-between gap-3">
                <span className="text-charcoal/40 text-xs font-sans">
                  {selectedFiles.length} file{selectedFiles.length !== 1 ? 's' : ''} selected
                </span>
                <div className="flex gap-3">
                  <button
                    onClick={() => { setUploadOpen(false); setSelectedFiles([]); }}
                    className="px-4 py-2 rounded-lg border border-charcoal/15 text-charcoal text-sm font-sans hover:bg-charcoal/5 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpload}
                    disabled={selectedFiles.length === 0}
                    className="flex items-center gap-2 px-5 py-2 bg-charcoal text-cream rounded-lg text-sm font-sans hover:bg-charcoal/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Upload className="w-4 h-4" />
                    Upload {selectedFiles.length > 0 ? `${selectedFiles.length} file${selectedFiles.length !== 1 ? 's' : ''}` : ''}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Page Header ───────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-serif text-2xl md:text-3xl text-charcoal">Gallery</h2>
          <p className="text-charcoal/60 mt-1 font-sans text-sm">Manage your photo gallery and categories</p>
        </div>
        <button
          onClick={() => setUploadOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-charcoal text-cream rounded-xl text-sm font-sans font-medium hover:bg-charcoal/90 transition-all shadow-sm"
        >
          <Upload className="w-4 h-4" />
          Upload Media
        </button>
      </div>

      {/* ── Category Management (Collapsible) ─────────────── */}
      <div className="bg-white/80 backdrop-blur-sm rounded-xl border border-charcoal/10 overflow-hidden">
        {/* Dropdown Header */}
        <button
          onClick={() => setCatPanelOpen(!catPanelOpen)}
          className="w-full flex items-center justify-between px-5 py-4 hover:bg-charcoal/[0.02] transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blush/20 flex items-center justify-center">
              <FolderOpen className="w-4 h-4 text-charcoal/70" />
            </div>
            <div className="text-left">
              <h3 className="font-serif text-base text-charcoal">Categories</h3>
              <p className="text-charcoal/40 text-xs font-sans">
                {loadingCats ? 'Loading...' : `${categories.length} categor${categories.length !== 1 ? 'ies' : 'y'}`}
              </p>
            </div>
          </div>
          {catPanelOpen ? (
            <ChevronUp className="w-4 h-4 text-charcoal/40" />
          ) : (
            <ChevronDown className="w-4 h-4 text-charcoal/40" />
          )}
        </button>

        {/* Dropdown Content */}
        {catPanelOpen && (
          <div className="border-t border-charcoal/10 p-5 space-y-4 animate-fade-in">

            {/* Add Category Button */}
            {!addingCat && (
              <button
                onClick={() => setAddingCat(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-charcoal/15 text-charcoal text-xs font-sans hover:bg-charcoal/5 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                Add New Category
              </button>
            )}

            {/* Add Category Form */}
            {addingCat && (
              <div className="p-4 bg-offwhite rounded-xl border border-charcoal/10 space-y-3">
                <p className="text-xs font-sans font-medium text-charcoal/60 uppercase tracking-wide">New Category</p>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" placeholder="Name (Spanish) *" value={newCat.name_es}
                    onChange={(e) => setNewCat((p) => ({ ...p, name_es: e.target.value }))}
                    className={inputCls} />
                  <input type="text" placeholder="Name (English) *" value={newCat.name_en}
                    onChange={(e) => setNewCat((p) => ({ ...p, name_en: e.target.value }))}
                    className={inputCls} />
                  <input type="text" placeholder="Subtitle (Spanish)" value={newCat.subtitle_es}
                    onChange={(e) => setNewCat((p) => ({ ...p, subtitle_es: e.target.value }))}
                    className={inputCls} />
                  <input type="text" placeholder="Subtitle (English)" value={newCat.subtitle_en}
                    onChange={(e) => setNewCat((p) => ({ ...p, subtitle_en: e.target.value }))}
                    className={inputCls} />
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => { setAddingCat(false); setNewCat(emptyNewCat); }}
                    className="px-3 py-1.5 rounded-lg border border-charcoal/15 text-charcoal/60 text-sm font-sans hover:bg-charcoal/5 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddCategory}
                    disabled={savingCat || !newCat.name_es.trim() || !newCat.name_en.trim()}
                    className="flex items-center gap-1.5 px-4 py-1.5 bg-charcoal text-cream rounded-lg text-sm font-sans hover:bg-charcoal/90 disabled:opacity-50 transition-all"
                  >
                    {savingCat ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                    Save Category
                  </button>
                </div>
              </div>
            )}

            {/* Category List */}
            {loadingCats ? (
              <div className="flex items-center gap-2 py-3 text-charcoal/40 text-sm font-sans">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading...
              </div>
            ) : categories.length === 0 ? (
              <p className="text-charcoal/40 text-sm font-sans py-2 text-center">No categories yet.</p>
            ) : (
              <div className="space-y-2">
                {categories.map((cat) => (
                  <div key={cat.id} className="rounded-xl border border-charcoal/10 overflow-hidden group">
                    {editingCatId === cat.id ? (
                      // Edit Mode
                      <div className="p-4 bg-offwhite space-y-3">
                        <p className="text-xs font-sans font-medium text-charcoal/60 uppercase tracking-wide">Editing: {cat.name_en}</p>
                        <div className="grid grid-cols-2 gap-2">
                          <input type="text" placeholder="Name (Spanish) *" value={editingCatValues.name_es}
                            onChange={(e) => setEditingCatValues((p) => ({ ...p, name_es: e.target.value }))}
                            className={inputCls} />
                          <input type="text" placeholder="Name (English) *" value={editingCatValues.name_en}
                            onChange={(e) => setEditingCatValues((p) => ({ ...p, name_en: e.target.value }))}
                            className={inputCls} />
                          <input type="text" placeholder="Subtitle (Spanish)" value={editingCatValues.subtitle_es}
                            onChange={(e) => setEditingCatValues((p) => ({ ...p, subtitle_es: e.target.value }))}
                            className={inputCls} />
                          <input type="text" placeholder="Subtitle (English)" value={editingCatValues.subtitle_en}
                            onChange={(e) => setEditingCatValues((p) => ({ ...p, subtitle_en: e.target.value }))}
                            className={inputCls} />
                        </div>
                        <div className="flex gap-2 justify-end">
                          <button onClick={() => setEditingCatId(null)}
                            className="px-3 py-1.5 rounded-lg border border-charcoal/15 text-charcoal/60 text-sm font-sans hover:bg-charcoal/5 transition-all">
                            Cancel
                          </button>
                          <button onClick={() => handleSaveEditCat(cat.id)} disabled={savingCat}
                            className="flex items-center gap-1.5 px-4 py-1.5 bg-charcoal text-cream rounded-lg text-sm font-sans hover:bg-charcoal/90 disabled:opacity-50 transition-all">
                            {savingCat ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      // View Mode
                      <div className="flex items-center gap-3 px-4 py-3 bg-white hover:bg-offwhite transition-colors">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-charcoal font-sans font-medium">
                            {cat.name_en}
                            <span className="text-charcoal/40 mx-1.5">/</span>
                            {cat.name_es}
                          </p>
                          {(cat.subtitle_en || cat.subtitle_es) && (
                            <p className="text-xs text-charcoal/50 font-sans truncate mt-0.5">
                              {cat.subtitle_en || cat.subtitle_es}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                          <button
                            onClick={() => {
                              setEditingCatId(cat.id);
                              setEditingCatValues({
                                name_es: cat.name_es, name_en: cat.name_en,
                                subtitle_es: cat.subtitle_es || '', subtitle_en: cat.subtitle_en || '',
                              });
                            }}
                            className="p-1.5 rounded-lg text-charcoal/50 hover:text-charcoal hover:bg-charcoal/10 transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(cat.id)}
                            className="p-1.5 rounded-lg text-charcoal/50 hover:text-red-500 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Gallery Filter Tabs ────────────────────────────── */}
      <div className="flex gap-2 flex-wrap">
        {[
          { id: 'all', label: `All (${gallery.length})` },
          { id: 'featured', label: `⭐ Featured (${gallery.filter((g) => g.is_featured).length})`, amber: true },
          ...categories.map((cat) => ({
            id: cat.id,
            label: `${cat.name_en} (${gallery.filter((g) => g.category_id === cat.id).length})`,
          })),
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterCategory(tab.id)}
            className={`px-4 py-2 rounded-full text-xs font-sans font-medium transition-all ${
              filterCategory === tab.id
                ? (tab as any).amber ? 'bg-amber-500 text-white' : 'bg-charcoal text-cream'
                : (tab as any).amber
                  ? 'bg-white border border-charcoal/15 text-charcoal/70 hover:bg-amber-50'
                  : 'bg-white border border-charcoal/15 text-charcoal/70 hover:bg-charcoal/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Gallery Grid ──────────────────────────────────── */}
      {loadingGallery ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-charcoal/40 animate-spin" />
          <span className="ml-2 text-charcoal/50 text-sm font-sans">Loading gallery...</span>
        </div>
      ) : filteredGallery.length === 0 ? (
        <div className="text-center py-16 bg-white/60 rounded-xl border border-charcoal/10">
          <ImageIcon className="w-12 h-12 text-charcoal/20 mx-auto mb-3" />
          <p className="text-charcoal/40 font-sans text-sm">
            {gallery.length === 0
              ? 'No media yet. Click "Upload Media" to get started.'
              : 'No media in this category.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {filteredGallery.map((item) => (
            <div key={item.id} className="group relative aspect-square rounded-xl overflow-hidden bg-charcoal/10">
              {item.media_type === 'video' ? (
                <video src={item.public_url} className="w-full h-full object-cover" muted />
              ) : (
                <img
                  src={item.public_url}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}

              {/* Overlays */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300" />
              {item.is_featured && (
                <div className="absolute top-2 left-2 bg-amber-400/90 backdrop-blur-sm rounded-full p-1">
                  <Star className="w-3 h-3 text-white fill-white" />
                </div>
              )}
              {item.category_id && (
                <div className="absolute bottom-2 left-2 bg-black/40 backdrop-blur-sm rounded-full px-2 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-white text-[10px] font-sans">
                    {categories.find((c) => c.id === item.category_id)?.name_en || ''}
                  </span>
                </div>
              )}
              <div className="absolute top-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => toggleFeatured(item)}
                  title={item.is_featured ? 'Remove featured' : 'Set as featured'}
                  className={`p-1.5 rounded-lg backdrop-blur-sm transition-all ${
                    item.is_featured
                      ? 'bg-amber-400/90 text-white'
                      : 'bg-white/80 text-charcoal/70 hover:bg-amber-50 hover:text-amber-500'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${item.is_featured ? 'fill-white' : ''}`} />
                </button>
                <button
                  onClick={() => deleteGalleryItem(item)}
                  title="Delete"
                  className="p-1.5 rounded-lg bg-white/80 backdrop-blur-sm text-charcoal/70 hover:bg-red-50 hover:text-red-500 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GalleryManager;
