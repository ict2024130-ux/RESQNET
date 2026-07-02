import { useEffect, useState } from 'react'
import { useLanguageStore } from '../useLanguageStore'
import { t } from '../i18n'
import { supabase } from '../supabaseClient'
import type { Resource } from '../types'
import { Package, Loader2, RefreshCw, Phone, MapPin, CheckCircle2 } from 'lucide-react'

export function Resources() {
  const { language } = useLanguageStore()
  const [resources, setResources] = useState<Resource[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadResources() {
    setLoading(true)
    setError('')
    const { data, error: err } = await supabase
      .from('resources')
      .select('*')
      .eq('is_available', true)
      .order('created_at', { ascending: false })
    if (err) setError(t('networkError', language))
    else setResources(data || [])
    setLoading(false)
  }

  useEffect(() => { loadResources() }, [])

  const resourceIcons: Record<string, string> = {
    food: 'bg-orange-100 text-orange-600',
    water: 'bg-blue-100 text-blue-600',
    medical: 'bg-red-100 text-red-600',
    shelter: 'bg-green-100 text-green-600',
    clothing: 'bg-purple-100 text-purple-600',
    equipment: 'bg-gray-100 text-gray-600',
    transport: 'bg-yellow-100 text-yellow-600',
    other: 'bg-slate-100 text-slate-600',
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t('resources', language)}</h1>
        <button onClick={loadResources} className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">
          <RefreshCw className="w-4 h-4" />{t('refresh', language)}
        </button>
      </div>

      {error && <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">{error}</div>}
      {loading && <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-red-600" /></div>}
      {!loading && resources.length === 0 && <p className="text-gray-500 py-8 text-center">{t('noResources', language)}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {resources.map((r) => (
          <div key={r.id} className="bg-white rounded-lg border border-gray-200 p-5">
            <div className={`inline-flex p-2 rounded-lg ${resourceIcons[r.type] || resourceIcons.other}`}>
              <Package className="w-5 h-5" />
            </div>
            <h3 className="font-medium text-gray-900 mt-3">{r.name}</h3>
            <p className="text-sm text-gray-600 mt-1">{t(r.type, language)} &middot; {r.quantity} {r.unit}</p>
            {r.location && <p className="text-sm text-gray-500 mt-2 flex items-center gap-1"><MapPin className="w-3 h-3" />{r.location}</p>}
            {r.district && <p className="text-sm text-gray-500">{r.district}</p>}
            {r.contact_name && <p className="text-sm text-gray-500 mt-2 flex items-center gap-1"><Phone className="w-3 h-3" />{r.contact_name}</p>}
            {r.contact_phone && <p className="text-sm text-gray-500">{r.contact_phone}</p>}
            <div className="mt-3 flex items-center gap-1 text-sm text-green-600">
              <CheckCircle2 className="w-4 h-4" />{t('available', language)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
