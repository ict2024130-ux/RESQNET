import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Language } from './i18n'

interface LanguageState {
  language: Language
  setLanguage: (lang: Language) => void
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: 'en',
      setLanguage: (lang) => set({ language: lang }),
    }),
    {
      name: 'resqnet-language',
    }
  )
)
