import api from './api'
import { API_BASE_URL } from './api'

export const SHORT_URL_BASE = import.meta.env.VITE_SHORT_URL_BASE || API_BASE_URL

export const formatShortURL = (shortCode?: string | null) => {
  return shortCode ? `${SHORT_URL_BASE}/${shortCode}` : SHORT_URL_BASE
}

export interface URLCreateRequest {
  long_url: string
  custom_alias?: string
  password?: string
  expiry_date?: string
  campaign_id?: number
  generate_qr: boolean
}

export interface URL {
  id: number
  short_code: string | null
  long_url: string
  custom_alias?: string
  total_clicks: number
  unique_clicks: number
  qr_code_path?: string
  created_at: string
  is_active: boolean
}

export interface AnalyticsSummary {
  total_clicks: number
  unique_clicks: number
  ctr: number
  top_referrers: Array<{ referrer: string; count: number }>
  top_countries: Array<{ country: string; count: number }>
  top_browsers: Array<{ browser: string; count: number }>
  clicks_by_date: Array<{ date: string; clicks: number }>
}

export interface Campaign {
  id: number
  name: string
  description?: string
  source?: string
  medium?: string
  utm_campaign?: string
  created_at: string
  updated_at: string
}

export interface DashboardStats {
  total_links: number
  total_clicks: number
  active_campaigns: number
  qr_codes_generated: number
  average_ctr: number
}

export interface Dashboard {
  stats: DashboardStats
  top_links: URL[]
  recent_links: URL[]
}

export const urlService = {
  createURL: async (data: URLCreateRequest) => {
    const response = await api.post('/urls/create', data)
    return response.data
  },

  listURLs: async (skip = 0, limit = 100) => {
    const response = await api.get('/urls/list', {
      params: { skip, limit },
    })
    return response.data as URL[]
  },

  getURL: async (urlId: number) => {
    const response = await api.get(`/urls/${urlId}`)
    return response.data as URL
  },

  updateURL: async (urlId: number, data: Partial<URLCreateRequest>) => {
    const response = await api.put(`/urls/${urlId}`, data)
    return response.data as URL
  },

  deleteURL: async (urlId: number) => {
    const response = await api.delete(`/urls/${urlId}`)
    return response.data
  },

  checkAlias: async (alias: string) => {
    const response = await api.get(`/urls/check-alias/${alias}`)
    return response.data as { available: boolean; alias: string }
  },

  getRecentURLs: async (limit = 10) => {
    const response = await api.get('/urls/recent/list', {
      params: { limit },
    })
    return response.data as URL[]
  },

  getTopURLs: async (limit = 5) => {
    const response = await api.get('/urls/top/performing', {
      params: { limit },
    })
    return response.data as URL[]
  },

  getAnalytics: async (urlId: number) => {
    const response = await api.get(`/analytics/${urlId}`)
    return response.data as AnalyticsSummary
  },

  getDashboard: async () => {
    const response = await api.get('/dashboard')
    return response.data as Dashboard
  },

  generateQR: async (urlId: number) => {
    const response = await api.post(`/qr/${urlId}/generate`)
    return response.data
  },

  getQR: async (urlId: number) => {
    const response = await api.get(`/qr/${urlId}`, {
      responseType: 'blob',
    })
    return response.data
  },
}

export const campaignService = {
  createCampaign: async (data: Omit<Campaign, 'id' | 'created_at' | 'updated_at'>) => {
    const response = await api.post('/campaigns', data)
    return response.data as Campaign
  },

  listCampaigns: async () => {
    const response = await api.get('/campaigns')
    return response.data as Campaign[]
  },

  getCampaign: async (campaignId: number) => {
    const response = await api.get(`/campaigns/${campaignId}`)
    return response.data as Campaign
  },

  updateCampaign: async (campaignId: number, data: Partial<Campaign>) => {
    const response = await api.put(`/campaigns/${campaignId}`, data)
    return response.data as Campaign
  },

  deleteCampaign: async (campaignId: number) => {
    const response = await api.delete(`/campaigns/${campaignId}`)
    return response.data
  },
}
