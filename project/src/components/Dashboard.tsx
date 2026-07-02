import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguageStore } from '../useLanguageStore'
import { t } from '../i18n'
import { supabase } from '../supabaseClient'
import type { Incident, Resource, Donation } from '../types'
import { AlertTriangle, MapPin, Package, Heart, ArrowRight, Loader2, Phone } from 'lucide-react'

export function Dashboard() {
  const { language } = useLanguageStore()
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [resources, setResources] = useState<Resource[]>([])
  const [donations, setDonations] = useState<Donation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      const [inc, res, don] = await Promise.all([
        supabase.from('incidents').select('*').eq('status', 'active').order('created_at', { ascending: false }).limit(5),
        supabase.from('resources').select('*').eq('is_available', true).order('created_at', { ascending: false }).limit(5),
        supabase.from('donations').select('*').order('created_at', { ascending: false }).limit(5),
      ])
      setIncidents(inc.data || [])
      setResources(res.data || [])
      setDonations(don.data || [])
      setLoading(false)
    }
    loadData()
  }, [])

  const stats = [
    { label: t('activeIncidents', language), value: incidents.length, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
    { label: t('resourcesAvailable', language), value: resources.length, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: t('totalDonations', language), value: `LKR ${donations.reduce((s, d) => s + Number(d.amount), 0).toLocaleString()}`, icon: Heart, color: 'text-green-600', bg: 'bg-green-50' },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-red-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-xl p-6 md:p-8 text-white">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">{t('welcome', language)}</h1>
        <p className="text-red-100 mb-6">{t('welcomeText', language)}</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link to="/report" className="bg-white/20 hover:bg-white/30 rounded-lg p-3 text-center text-sm font-medium transition-colors">
            {t('reportIncident', language)}
          </Link>
          <Link to="/map" className="bg-white/20 hover:bg-white/30 rounded-lg p-3 text-center text-sm font-medium transition-colors">
            {t('viewMap', language)}
          </Link>
          <Link to="/resources" className="bg-white/20 hover:bg-white/30 rounded-lg p-3 text-center text-sm font-medium transition-colors">
            {t('findResources', language)}
          </Link>
          <Link to="/donate" className="bg-white/20 hover:bg-white/30 rounded-lg p-3 text-center text-sm font-medium transition-colors">
            {t('makeDonation', language)}
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className={`inline-flex p-2 rounded-lg ${stat.bg}`}>
                <Icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-600">{stat.label}</p>
            </div>
          )
        })}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">{t('latestIncidents', language)}</h2>
          <Link to="/incidents" className="text-sm text-red-600 font-medium hover:underline flex items-center gap-1">
            {t('viewAll', language)} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {incidents.length === 0 ? (
          <p className="text-sm text-gray-500 py-4">{t('noIncidents', language)}</p>
        ) : (
          <div className="space-y-3">
            {incidents.map((incident) => (
              <div key={incident.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 border border-gray-100">
                <div className={`p-2 rounded-lg ${
                  incident.severity === 'critical' ? 'bg-red-100' :
                  incident.severity === 'high' ? 'bg-orange-100' :
                  incident.severity === 'medium' ? 'bg-yellow-100' : 'bg-green-100'
                }`}>
                  <AlertTriangle className={`w-4 h-4 ${
                    incident.severity === 'critical' ? 'text-red-600' :
                    incident.severity === 'high' ? 'text-orange-600' :
                    incident.severity === 'medium' ? 'text-yellow-600' : 'text-green-600'
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-gray-900 truncate">{incident.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500">{t(incident.type, language)}</span>
                    <span className="text-xs text-gray-400">{t(incident.severity, language)}</span>
                    {incident.district && <span className="text-xs text-gray-500 flex items-center gap-1"><MapPin className="w-3 h-3" />{incident.district}</span>}
                  </div>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">
                  {new Date(incident.created_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Phone className="w-5 h-5 text-red-600" />
          <h2 className="text-lg font-semibold text-gray-900">{t('emergencyServices', language)}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-3 bg-red-50 rounded-lg border border-red-100">
            <p className="text-sm font-medium text-red-900">{t('hotline', language)}</p>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
            <p className="text-sm font-medium text-blue-900">{t('ambulance', language)}</p>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg border border-amber-100">
            <p className="text-sm font-medium text-amber-900">{t('police', language)}</p>
          </div>
          <div className="p-3 bg-orange-50 rounded-lg border border-orange-100">
            <p className="text-sm font-medium text-orange-900">{t('fireHotline', language)}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
