const fs = require('fs');
const file = 'src/components/admin/EditContentPage.tsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Add types and defaults
const typeInsert = `
type AboutUsContent = {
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

const defaultAboutUs: Omit<AboutUsContent, 'id'> = {
  home_subtitle: 'Acerca de Mí',
  home_subtitle_en: 'About Me',
  home_title: 'Hola, soy Daylis Velazquez',
  home_title_en: 'Hello, I\\'m Daylis Velazquez',
  home_description_1: 'Soy fotógrafa profesional basada en Nashville...',
  home_description_1_en: 'I am a professional photographer based in Nashville...',
  home_description_2: 'Ubicada en Nashville, ofrezco mis servicios...',
  home_description_2_en: 'Located in Nashville, I offer my services...',
  home_button_text: 'Conoce Más Sobre Mí',
  home_button_text_en: 'Learn More About Me',
  page_subtitle: 'Acerca de Mí',
  page_subtitle_en: 'About Me',
  page_title: 'Hola, soy Daylis',
  page_title_en: 'Hello, I\\'m Daylis',
  page_description_1: 'Soy una fotógrafa profesional afincada en Nashville...',
  page_description_1_en: 'I am a professional photographer based in Nashville...',
  page_description_2: 'Mi enfoque hacia la fotografía se centra en crear...',
  page_description_2_en: 'My approach to photography is focused on...',
  page_description_3: 'Cuando no estoy detrás de la cámara...',
  page_description_3_en: 'When I am not behind the camera...',
  image_url: '',
  image_position_x: 50,
  image_position_y: 50,
};
`;

content = content.replace("const EditContentPage = () => {", typeInsert + "\nconst EditContentPage = () => {");

// 2. Add State variables
const stateInsert = `
  const [aboutOpen, setAboutOpen] = useState(false);
  const [about, setAbout] = useState<AboutUsContent | null>(null);
  const [aboutForm, setAboutForm] = useState(defaultAboutUs);
  const [aboutPreviewImage, setAboutPreviewImage] = useState<string>('');
  const aboutFileInputRef = useRef<HTMLInputElement>(null);
  const [savingAbout, setSavingAbout] = useState(false);
  const [uploadingAbout, setUploadingAbout] = useState(false);
`;

content = content.replace("const fileInputRef = useRef<HTMLInputElement>(null);", "const fileInputRef = useRef<HTMLInputElement>(null);\n" + stateInsert);

// 3. Update useEffect and fetch logic
const fetchInsert = `
  useEffect(() => {
    fetchHeroContent();
    fetchAboutContent();
  }, []);

  const fetchAboutContent = async () => {
    const { data, error } = await supabase
      .from('about_us_content')
      .select('*')
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching about us content:', error);
      return;
    }

    if (data) {
      setAbout(data);
      setAboutForm({
        home_subtitle: data.home_subtitle,
        home_subtitle_en: data.home_subtitle_en,
        home_title: data.home_title,
        home_title_en: data.home_title_en,
        home_description_1: data.home_description_1,
        home_description_1_en: data.home_description_1_en,
        home_description_2: data.home_description_2,
        home_description_2_en: data.home_description_2_en,
        home_button_text: data.home_button_text,
        home_button_text_en: data.home_button_text_en,
        page_subtitle: data.page_subtitle,
        page_subtitle_en: data.page_subtitle_en,
        page_title: data.page_title,
        page_title_en: data.page_title_en,
        page_description_1: data.page_description_1,
        page_description_1_en: data.page_description_1_en,
        page_description_2: data.page_description_2,
        page_description_2_en: data.page_description_2_en,
        page_description_3: data.page_description_3,
        page_description_3_en: data.page_description_3_en,
        image_url: data.image_url,
        image_position_x: data.image_position_x,
        image_position_y: data.image_position_y,
      });
      setAboutPreviewImage(data.image_url);
    }
  };
`;
content = content.replace("useEffect(() => {\n    fetchHeroContent();\n  }, []);", fetchInsert);

// 4. Update handlers (handleAboutImageUpload, handleSaveAbout)
const handlersInsert = `
  const handleAboutImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const localUrl = URL.createObjectURL(file);
    setAboutPreviewImage(localUrl);
    setUploadingAbout(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = \`about-\${Date.now()}.\${fileExt}\`;
      const filePath = \`about/\${fileName}\`;

      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        setMessage({ type: 'error', text: \`Upload failed: \${uploadError.message}\` });
        setUploadingAbout(false);
        return;
      }

      const { data: urlData } = supabase.storage
        .from('images')
        .getPublicUrl(filePath);

      setAboutForm((prev) => ({ ...prev, image_url: urlData.publicUrl }));
      setAboutPreviewImage(urlData.publicUrl);
      setMessage({ type: 'success', text: 'Image uploaded successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to upload image.' });
    }

    setUploadingAbout(false);
  };

  const handleSaveAbout = async () => {
    setSavingAbout(true);
    setMessage(null);

    try {
      if (about?.id) {
        const { error } = await supabase
          .from('about_us_content')
          .update({
            ...aboutForm,
            updated_at: new Date().toISOString(),
          })
          .eq('id', about.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('about_us_content')
          .insert({ ...aboutForm });

        if (error) throw error;
      }

      setMessage({ type: 'success', text: 'About Us section saved successfully!' });
      await fetchAboutContent();
    } catch (err: any) {
      setMessage({ type: 'error', text: \`Failed to save: \${err.message}\` });
    }

    setSavingAbout(false);
    setTimeout(() => setMessage(null), 4000);
  };

  const updateAboutField = (field: keyof AboutUsContent, value: string | number) => {
    setAboutForm((prev) => ({ ...prev, [field]: value }));
  };
`;

content = content.replace("const updateField = (field: string, value: string | number) => {", handlersInsert + "\n  const updateField = (field: string, value: string | number) => {");

fs.writeFileSync(file, content);
