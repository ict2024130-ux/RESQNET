import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useLanguageStore } from '../useLanguageStore'
import { t } from '../i18n'
import { Menu, X, Shield, LogIn, LogOut, User } from 'lucide-react'

const links = [
  { path: '/', label: 'dashboard' },
  { path: '/map', label: 'map' },
  { path: '/incidents', label: 'incidents' },
  { path: '/report', label: 'report' },
  { path: '/resources', label: 'resources' },
  { path: '/donate', label: 'donate' },
]

export function MobileNav() {
  const [open, setOpen] = useState(false)
  const { user, signOut } = useAuth()
  const { language } = useLanguageStore()
  const location = useLocation()

  return (
    <>
      <button onClick={() => setOpen(true)} className="p-2 text-gray-600">
        <Menu className="w-6 h-6" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setOpen(false)}>
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
                <Shield className="w-6 h-6 text-red-600" />
                <span className="font-bold text-lg text-gray-900">{t('appName', language)}</span>
              </Link>
              <button onClick={() => setOpen(false)} className="p-2 text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-4 space-y-1">
              {links.map((l) => {
                const isActive = location.pathname === l.path
                return (
                  <Link
                    key={l.path}
                    to={l.path}
                    onClick={() => setOpen(false)}
                    className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                      isActive ? 'bg-red-50 text-red-700' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {t(l.label, language)}
                  </Link>
                )
              })}
            </nav>
            <div className="p-4 border-t border-gray-200">
              {user ? (
                <div className="space-y-2">
                  <Link to="/account" onClick={() => setOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600">
                    <User className="w-5 h-5" />{t('myAccount', language)}
                  </Link>
                  <button onClick={() => { signOut(); setOpen(false) }} className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600">
                    <LogOut className="w-5 h-5" />{t('logout', language)}
                  </button>
                </div>
              ) : (
                <Link to="/auth" onClick={() => setOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm font-medium bg-red-600 text-white rounded-lg">
                  <LogIn className="w-5 h-5" />{t('login', language)}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
