import { create } from 'zustand';

type LanguageState = {
  language: 'es' | 'en';
  setLanguage: (lang: 'es' | 'en') => void;
  toggleLanguage: () => void;
};

export const useLanguageStore = create<LanguageState>((set) => ({
  language: 'es', // Default to Spanish as requested
  setLanguage: (lang) => set({ language: lang }),
  toggleLanguage: () => set((state) => ({ 
    language: state.language === 'es' ? 'en' : 'es' 
  })),
}));
