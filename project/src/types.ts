export interface Incident {
  id: string
  title: string
  description: string
  type: string
  severity: string
  district: string | null
  latitude: number | null
  longitude: number | null
  status: string
  created_at: string
}

export interface Resource {
  id: string
  name: string
  type: string
  quantity: number
  unit: string
  location: string | null
  district: string | null
  contact_name: string | null
  contact_phone: string | null
  is_available: boolean
  created_at: string
}

export interface Donation {
  id: string
  donor_name: string
  amount: number
  currency: string
  message: string | null
  is_anonymous: boolean
  created_at: string
}
