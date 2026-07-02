import { useState, useRef, useEffect } from 'react'
import { useLanguageStore } from '../useLanguageStore'
import { Globe } from 'lucide-react'

const languages = [
  { code: 'en' as const, label: 'English' },
  { code: 'si' as const, label: 'සිංහල' },
  { code: 'ta' as const, label: 'தமிழ்' },
]

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguageStore()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100"
      >
        <Globe className="w-4 h-4" />
        <span className="uppercase">{language}</span>
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
          {languages.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                setLanguage(l.code)
                setOpen(false)
              }}
              className={`w-full text-left px-4 py-2 text-sm ${
                language === l.code ? 'bg-red-50 text-red-700 font-medium' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
