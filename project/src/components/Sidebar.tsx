import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useLanguageStore } from '../useLanguageStore'
import { t } from '../i18n'
import {
  LayoutDashboard,
  MapPin,
  AlertTriangle,
  FileText,
  Package,
  Heart,
  LogIn,
  LogOut,
  User,
  Shield,
} from 'lucide-react'

export function Sidebar() {
  const { user, signOut } = useAuth()
  const { language } = useLanguageStore()
  const location = useLocation()

  const links = [
    { path: '/', label: t('dashboard', language), icon: LayoutDashboard },
    { path: '/map', label: t('map', language), icon: MapPin },
    { path: '/incidents', label: t('incidents', language), icon: AlertTriangle },
    { path: '/report', label: t('report', language), icon: FileText },
    { path: '/resources', label: t('resources', language), icon: Package },
    { path: '/donate', label: t('donate', language), icon: Heart },
  ]

  return (
    <aside className="hidden md:flex w-64 flex-col bg-white border-r border-gray-200">
      <div className="p-4 border-b border-gray-200">
        <Link to="/" className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-red-600" />
          <span className="font-bold text-lg text-gray-900">{t('appName', language)}</span>
        </Link>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon
          const isActive = location.pathname === link.path
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-red-50 text-red-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon className="w-5 h-5" />
              {link.label}
            </Link>
          )
        })}
      </nav>
      <div className="p-4 border-t border-gray-200">
        {user ? (
          <div className="space-y-2">
            <Link
              to="/account"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            >
              <User className="w-5 h-5" />
              {t('myAccount', language)}
            </Link>
            <button
              onClick={() => signOut()}
              className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            >
              <LogOut className="w-5 h-5" />
              {t('logout', language)}
            </button>
          </div>
        ) : (
          <Link
            to="/auth"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium bg-red-600 text-white hover:bg-red-700"
          >
            <LogIn className="w-5 h-5" />
            {t('login', language)}
          </Link>
        )}
      </div>
    </aside>
  )
}
