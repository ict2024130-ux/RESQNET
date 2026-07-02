import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet'
import { useLanguageStore } from '../useLanguageStore'
import { t } from '../i18n'
import { supabase } from '../supabaseClient'

import type { Incident } from '../types'
import { AlertTriangle, RefreshCw, Loader2 } from 'lucide-react'
import L from 'leaflet'

const incidentIcons: Record<string, L.Icon> = {
  flood: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  }),
  landslide: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-brown.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  }),
  fire: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  }),
  cyclone: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  }),
  earthquake: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  }),
  tsunami: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  }),
  drought: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-yellow.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  }),
  other: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-grey.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  }),
}

const severityColors: Record<string, string> = {
  low: '#22c55e',
  medium: '#eab308',
  high: '#f97316',
  critical: '#dc2626',
}

const severityRadius: Record<string, number> = {
  low: 5000,
  medium: 10000,
  high: 20000,
  critical: 35000,
}

export function IncidentMap() {
  const { language } = useLanguageStore()
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [filterSeverity, setFilterSeverity] = useState<string>('all')
  const [showFilters, setShowFilters] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  const center: [number, number] = [7.8731, 80.7718]

  async function loadIncidents() {
    setLoading(true)
    setError('')
    let query = supabase
      .from('incidents')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false })

    if (filterType !== 'all') {
      query = query.eq('type', filterType)
    }
    if (filterSeverity !== 'all') {
      query = query.eq('severity', filterSeverity)
    }

    const { data, error: err } = await query
    if (err) {
      setError(t('networkError', language))
    } else {
      setIncidents(data || [])
      setLastUpdated(new Date())
    }
    setLoading(false)
  }

  useEffect(() => {
    loadIncidents()
  }, [filterType, filterSeverity])

  useEffect(() => {
    const interval = setInterval(() => {
      loadIncidents()
    }, 30000)
    return () => clearInterval(interval)
  }, [filterType, filterSeverity])

  useEffect(() => {
    const channel = supabase
      .channel('incidents-map')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'incidents' }, () => {
        loadIncidents()
      })
      .subscribe()
    return () => { channel.unsubscribe() }
  }, [filterType, filterSeverity])

  const filteredIncidents = incidents.filter(i => {
    const typeMatch = filterType === 'all' || i.type === filterType
    const severityMatch = filterSeverity === 'all' || i.severity === filterSeverity
    return typeMatch && severityMatch && i.latitude && i.longitude
  })

  const incidentTypes = ['flood', 'landslide', 'fire', 'cyclone', 'earthquake', 'tsunami', 'drought', 'other']
  const severityLevels = ['low', 'medium', 'high', 'critical']

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('incidentsMap', language)}</h1>
          <p className="text-sm text-gray-600">{t('realTimeUpdates', language)} &middot; {t('lastUpdated', language)}: {lastUpdated.toLocaleTimeString()}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">
            {t('filter', language)}
          </button>
          <button onClick={loadIncidents} className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">
            <RefreshCw className="w-4 h-4" />
            {t('refresh', language)}
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="mb-4 p-4 bg-white rounded-lg border border-gray-200 flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('incidentTypes', language)}</label>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
              <option value="all">{t('allIncidents', language)}</option>
              {incidentTypes.map(typeName => (
                <option key={typeName} value={typeName}>{t(typeName, language)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('severityLevels', language)}</label>
            <select value={filterSeverity} onChange={(e) => setFilterSeverity(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
              <option value="all">{t('all', language)}</option>
              {severityLevels.map(s => (
                <option key={s} value={s}>{t(s, language)}</option>
              ))}
            </select>
          </div>
          <button onClick={() => { setFilterType('all'); setFilterSeverity('all') }} className="self-end px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg">
            {t('clearFilters', language)}
          </button>
        </div>
      )}

      {loading && incidents.length === 0 && (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-red-600" />
        </div>
      )}

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
          <AlertTriangle className="w-5 h-5" />
          {error}
        </div>
      )}

      <div className="flex-1 rounded-xl overflow-hidden border border-gray-200 min-h-[500px]">
        <MapContainer
          center={center}
          zoom={8}
          minZoom={7}
          maxZoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {filteredIncidents.map((incident) => (
            <div key={incident.id}>
              <Marker
                position={[incident.latitude!, incident.longitude!]}
                icon={incidentIcons[incident.type] || incidentIcons.other}
              >
                <Popup>
                  <div className="p-1">
                    <h3 className="font-bold text-gray-900">{incident.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{incident.description}</p>
                    <div className="flex items-center gap-2 mt-2 text-sm">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        incident.severity === 'critical' ? 'bg-red-100 text-red-700' :
                        incident.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                        incident.severity === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {t(incident.severity, language)}
                      </span>
                      <span className="text-gray-500">{t(incident.type, language)}</span>
                    </div>
                    {incident.district && (
                      <p className="text-sm text-gray-500 mt-1">{incident.district}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(incident.created_at).toLocaleString()}
                    </p>
                  </div>
                </Popup>
              </Marker>
              <Circle
                center={[incident.latitude!, incident.longitude!]}
                radius={severityRadius[incident.severity] || 10000}
                pathOptions={{
                  color: severityColors[incident.severity] || '#999',
                  fillColor: severityColors[incident.severity] || '#999',
                  fillOpacity: 0.15,
                  weight: 2,
                }}
              />
            </div>
          ))}
        </MapContainer>
      </div>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
        {incidentTypes.map(type => {
          const count = incidents.filter(i => i.type === type).length
          return (
            <div key={type} className="bg-white rounded-lg border border-gray-200 p-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: severityColors.critical }} />
                <span className="text-sm font-medium text-gray-700">{t(type, language)}</span>
              </div>
              <p className="text-lg font-bold text-gray-900 mt-1">{count}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
