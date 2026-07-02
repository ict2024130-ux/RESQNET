import { useEffect, useState } from 'react'
import { useLanguageStore } from '../useLanguageStore'
import { t } from '../i18n'
import { supabase } from '../supabaseClient'
import type { Donation } from '../types'
import { Heart, Loader2, RefreshCw, DollarSign, User, MessageSquare } from 'lucide-react'

export function DonorHub() {
  const { language } = useLanguageStore()
  const [donations, setDonations] = useState<Donation[]>([])
  const [loading, setLoading] = useState(true)
  const [formError, setFormError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [donorName, setDonorName] = useState('')
  const [amount, setAmount] = useState('')
  const [message, setMessage] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [formSuccess, setFormSuccess] = useState(false)

  async function loadDonations() {
    setLoading(true)
    const { data, error: err } = await supabase
      .from('donations')
      .select('*')
      .order('created_at', { ascending: false })
    if (err) setFormError(t('networkError', language))
    else setDonations(data || [])
    setLoading(false)
  }

  useEffect(() => { loadDonations() }, [])

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormLoading(true)
    setFormSuccess(false)
    const { error: err } = await supabase.from('donations').insert({
      donor_name: isAnonymous ? 'Anonymous' : donorName,
      amount: parseFloat(amount),
      currency: 'LKR',
      message: message || null,
      is_anonymous: isAnonymous,
    })
    if (err) {
      setFormError(t('donationError', language))
    } else {
      setFormSuccess(true)
      setDonorName('')
      setAmount('')
      setMessage('')
      setIsAnonymous(false)
      loadDonations()
    }
    setFormLoading(false)
  }

  const totalAmount = donations.reduce((s, d) => s + Number(d.amount), 0)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t('donate', language)}</h1>
        <button onClick={loadDonations} className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">
          <RefreshCw className="w-4 h-4" />{t('refresh', language)}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <div className="inline-flex p-2 bg-green-100 rounded-lg">
            <DollarSign className="w-5 h-5 text-green-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">LKR {totalAmount.toLocaleString()}</p>
          <p className="text-sm text-gray-600">{t('totalDonations', language)}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <div className="inline-flex p-2 bg-red-100 rounded-lg">
            <Heart className="w-5 h-5 text-red-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{donations.length}</p>
          <p className="text-sm text-gray-600">{t('donors', language)}</p>
        </div>
      </div>

      <button onClick={() => setShowForm(!showForm)} className="w-full py-3 px-4 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 flex items-center justify-center gap-2">
        <Heart className="w-4 h-4" />{t('donateNow', language)}
      </button>

      {showForm && (
        <form onSubmit={handleDonate} className="bg-white rounded-lg border border-gray-200 p-5 space-y-4">
          {formSuccess && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-700">
              {t('donationSuccess', language)}
            </div>
          )}
          {formError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {formError}
            </div>
          )}
          {!isAnonymous && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('donorName', language)}</label>
              <input type="text" value={donorName} onChange={(e) => setDonorName(e.target.value)} placeholder={t('namePlaceholder', language)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('donationAmount', language)} *</label>
            <input type="number" required min="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={t('amountPlaceholder', language)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('donationMessage', language)}</label>
            <textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t('messagePlaceholder', language)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none" />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} className="rounded border-gray-300" />
            {t('makeAnonymous', language)}
          </label>
          <button type="submit" disabled={formLoading} className="w-full py-2.5 px-4 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2">
            {formLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {t('donateNow', language)}
          </button>
        </form>
      )}

      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('recentDonations', language)}</h2>
        {loading && <div className="flex items-center justify-center h-32"><Loader2 className="w-6 h-6 animate-spin text-red-600" /></div>}
        {!loading && donations.length === 0 && <p className="text-gray-500 text-center py-4">{t('noDonations', language)}</p>}
        <div className="space-y-3">
          {donations.map((d) => (
            <div key={d.id} className="flex items-start gap-3 p-3 rounded-lg border border-gray-100">
              <div className="p-2 bg-red-50 rounded-lg">
                {d.is_anonymous ? <User className="w-4 h-4 text-red-600" /> : <Heart className="w-4 h-4 text-red-600" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">{d.is_anonymous ? t('anonymous', language) : d.donor_name}</span>
                  <span className="font-semibold text-gray-900">LKR {Number(d.amount).toLocaleString()}</span>
                </div>
                {d.message && <p className="text-sm text-gray-600 mt-1 flex items-center gap-1"><MessageSquare className="w-3 h-3" />{d.message}</p>}
                <p className="text-xs text-gray-400 mt-1">{new Date(d.created_at).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
