import { useEffect, useState } from 'react'
import { useLanguageStore } from '../useLanguageStore'
import { t } from '../i18n'
import { supabase } from '../supabaseClient'
import type { Incident } from '../types'
import { AlertTriangle, Loader2, RefreshCw, MapPin } from 'lucide-react'

export function IncidentsFeed() {
  const { language } = useLanguageStore()
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterSeverity, setFilterSeverity] = useState('all')

  async function loadIncidents() {
    setLoading(true)
    setError('')
    let query = supabase.from('incidents').select('*').order('created_at', { ascending: false })
    if (filterType !== 'all') query = query.eq('type', filterType)
    if (filterSeverity !== 'all') query = query.eq('severity', filterSeverity)
    const { data, error: err } = await query
    if (err) setError(t('networkError', language))
    else setIncidents(data || [])
    setLoading(false)
  }

  useEffect(() => { loadIncidents() }, [filterType, filterSeverity])

  const types = ['flood', 'landslide', 'fire', 'cyclone', 'earthquake', 'tsunami', 'drought', 'other']
  const severities = ['low', 'medium', 'high', 'critical']

  const severityBadge = (s: string) => {
    const map: Record<string, string> = {
      low: 'bg-green-100 text-green-700',
      medium: 'bg-yellow-100 text-yellow-700',
      high: 'bg-orange-100 text-orange-700',
      critical: 'bg-red-100 text-red-700',
    }
    return map[s] || 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t('incidents', language)}</h1>
        <button onClick={loadIncidents} className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">
          <RefreshCw className="w-4 h-4" />{t('refresh', language)}
        </button>
      </div>

      <div className="flex flex-wrap gap-3 bg-white p-4 rounded-lg border border-gray-200">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">{t('type', language)}</label>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
            <option value="all">{t('all', language)}</option>
            {types.map(typeName => <option key={typeName} value={typeName}>{t(typeName, language)}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">{t('severity', language)}</label>
          <select value={filterSeverity} onChange={(e) => setFilterSeverity(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
            <option value="all">{t('all', language)}</option>
            {severities.map(s => <option key={s} value={s}>{t(s, language)}</option>)}
          </select>
        </div>
        <button onClick={() => { setFilterType('all'); setFilterSeverity('all') }} className="self-end px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg">
          {t('clearFilters', language)}
        </button>
      </div>

      {error && <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">{error}</div>}
      {loading && <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-red-600" /></div>}
      {!loading && incidents.length === 0 && <p className="text-gray-500 py-8 text-center">{t('noIncidents', language)}</p>}

      <div className="space-y-3">
        {incidents.map((i) => (
          <div key={i.id} className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${severityBadge(i.severity)}`}>
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-gray-900">{i.title}</h3>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${severityBadge(i.severity)}`}>
                    {t(i.severity, language)}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{i.description}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                  <span>{t(i.type, language)}</span>
                  {i.district && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{i.district}</span>}
                  <span>{t(i.status, language)}</span>
                  <span>{new Date(i.created_at).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
