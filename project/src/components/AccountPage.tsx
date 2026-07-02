import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useLanguageStore } from '../useLanguageStore'
import { t } from '../i18n'
import { supabase } from '../supabaseClient'
import { sriLankaDistricts } from '../data/sriLankaDistricts'
import { Loader2, AlertCircle, Trash2, AlertTriangle, Save } from 'lucide-react'

export function AccountPage() {
  const { user, deleteAccount } = useAuth()
  const { language, setLanguage } = useLanguageStore()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [district, setDistrict] = useState('')
  const [lang, setLang] = useState(language)
  const [loading, setLoading] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    if (!user) return
    async function loadProfile() {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id ?? '')
        .maybeSingle()
      if (data) {
        setFullName(data.full_name || '')
        setPhone(data.phone || '')
        setDistrict(data.district || '')
        setLang(data.language || 'en')
      }
    }
    loadProfile()
  }, [user])

  const handleSave = async () => {
    setSaveError('')
    setSaveSuccess(false)
    setLoading(true)
    const { error } = await supabase
      .from('profiles')
      .upsert({
        id: user?.id ?? '',
        full_name: fullName,
        phone,
        district,
        language: lang,
        updated_at: new Date().toISOString(),
      })
    if (error) {
      setSaveError(t('profileError', language))
    } else {
      setSaveSuccess(true)
      setLanguage(lang)
    }
    setLoading(false)
  }

  const handleDelete = async () => {
    if (deleteConfirm !== 'DELETE') {
      setDeleteError(t('deleteAccountConfirm', language))
      return
    }
    setDeleteError('')
    setDeleteLoading(true)
    const { error } = await deleteAccount()
    if (error) {
      setDeleteError(t('deleteError', language))
      setDeleteLoading(false)
    } else {
      navigate('/')
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{t('myAccount', language)}</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('profile', language)}</h2>

        {saveSuccess && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
            {t('profileUpdated', language)}
          </div>
        )}
        {saveError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm text-red-700">
            <AlertCircle className="w-4 h-4" />
            {saveError}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('email', language)}</label>
            <input type="email" value={user?.email || ''} disabled className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('fullName', language)}</label>
            <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={t('fullNamePlaceholder', language)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('phone', language)}</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t('phonePlaceholder', language)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('district', language)}</label>
            <select value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none">
              <option value="">{t('districtPlaceholder', language)}</option>
              {sriLankaDistricts.map((d) => (
                <option key={d.name} value={d.name}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('language', language)}</label>
            <select value={lang} onChange={(e) => setLang(e.target.value as 'en' | 'si' | 'ta')} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none">
              <option value="en">{t('english', language)}</option>
              <option value="si">{t('sinhala', language)}</option>
              <option value="ta">{t('tamil', language)}</option>
            </select>
          </div>
          <button onClick={handleSave} disabled={loading} className="flex items-center gap-2 py-2.5 px-4 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <Save className="w-4 h-4" />
            {t('save', language)}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-red-200 p-6">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle className="w-5 h-5 text-red-600" />
          <h2 className="text-lg font-semibold text-red-700">{t('dangerZone', language)}</h2>
        </div>
        <p className="text-sm text-gray-600 mb-4">{t('dangerZoneDesc', language)}</p>
        <button onClick={() => setShowDeleteModal(true)} className="flex items-center gap-2 py-2.5 px-4 border border-red-300 text-red-700 rounded-lg font-medium hover:bg-red-50">
          <Trash2 className="w-4 h-4" />
          {t('deleteAccount', language)}
        </button>
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <h3 className="text-lg font-bold text-gray-900">{t('deleteAccount', language)}</h3>
            </div>
            <p className="text-sm text-gray-700 mb-2">{t('confirmDelete', language)}</p>
            <p className="text-sm text-red-600 mb-4">{t('deleteWarning', language)}</p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('deleteAccountConfirm', language)}</label>
              <input type="text" value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)} placeholder="DELETE" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none" />
            </div>
            {deleteError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                {deleteError}
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={() => { setShowDeleteModal(false); setDeleteConfirm(''); setDeleteError('') }} className="flex-1 py-2.5 px-4 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50">
                {t('cancel', language)}
              </button>
              <button onClick={handleDelete} disabled={deleteLoading} className="flex-1 py-2.5 px-4 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2">
                {deleteLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {t('confirm', language)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
