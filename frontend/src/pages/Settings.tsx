import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Bell,
  Check,
  Code2,
  Database,
  Download,
  KeyRound,
  Loader,
  RotateCcw,
  Shield,
  User,
} from 'lucide-react'
import { SHORT_URL_BASE } from '@/services/url'
import { authService, type User as UserProfile } from '@/services/auth'
import { clearAuthTokens } from '@/lib/auth'
import { useAuthStore } from '@/store/store'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

type Preferences = {
  emailAlerts: boolean
  weeklyDigest: boolean
  productUpdates: boolean
  defaultQr: boolean
  analyticsSampling: string
}

const defaultPreferences: Preferences = {
  emailAlerts: true,
  weeklyDigest: true,
  productUpdates: false,
  defaultQr: false,
  analyticsSampling: 'standard',
}

export default function Settings() {
  const { user, setUser, clearAuth } = useAuthStore()
  const [profile, setProfile] = useState<UserProfile | null>(user)
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [saved, setSaved] = useState(false)
  const [preferences, setPreferences] = useState<Preferences>(() => {
    const stored = localStorage.getItem('smartlink-preferences')
    return stored ? { ...defaultPreferences, ...JSON.parse(stored) } : defaultPreferences
  })

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const currentUser = await authService.me()
        setProfile(currentUser)
        setUser(currentUser)
      } catch {
        setProfile(user)
      } finally {
        setLoadingProfile(false)
      }
    }

    loadProfile()
  }, [setUser, user])

  const updatePreference = <TKey extends keyof Preferences>(key: TKey, value: Preferences[TKey]) => {
    setPreferences((current) => ({ ...current, [key]: value }))
    setSaved(false)
  }

  const savePreferences = () => {
    localStorage.setItem('smartlink-preferences', JSON.stringify(preferences))
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2200)
  }

  const resetPreferences = () => {
    setPreferences(defaultPreferences)
    localStorage.setItem('smartlink-preferences', JSON.stringify(defaultPreferences))
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2200)
  }

  const exportSettings = () => {
    const payload = {
      profile: profile ? { email: profile.email, username: profile.username, full_name: profile.full_name } : null,
      preferences,
      runtime: {
        api_base_url: API_BASE_URL,
        short_url_base: SHORT_URL_BASE,
      },
      exported_at: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'smartlink-settings.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const logoutEverywhere = () => {
    clearAuthTokens()
    clearAuth()
    window.location.href = '/login'
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-2">Settings</h1>
          <p className="text-lg text-gray-600">Account, defaults, privacy, and developer runtime controls.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={resetPreferences}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <RotateCcw size={17} />
            Reset
          </button>
          <button
            onClick={savePreferences}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-600/20 transition hover:bg-orange-700"
          >
            <Check size={17} />
            Save
          </button>
        </div>
      </div>

      {saved && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
          Settings saved locally.
        </div>
      )}

      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Profile</h2>
            <User className="text-orange-500" size={22} />
          </div>
          {loadingProfile ? (
            <div className="flex items-center py-12 text-sm font-medium text-gray-500">
              <Loader className="mr-2 animate-spin" size={18} />
              Loading profile...
            </div>
          ) : (
            <div className="space-y-4">
              <ReadonlyField label="Name" value={profile?.full_name || 'Not set'} />
              <ReadonlyField label="Username" value={profile?.username || 'Not available'} />
              <ReadonlyField label="Email" value={profile?.email || 'Not available'} />
              <ReadonlyField label="Role" value={profile?.is_admin ? 'Administrator' : 'Member'} />
            </div>
          )}
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6 xl:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Link Defaults</h2>
            <Database className="text-orange-500" size={22} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Toggle
              label="Generate QR codes by default"
              description="Preselect QR generation when creating new links."
              checked={preferences.defaultQr}
              onChange={(checked) => updatePreference('defaultQr', checked)}
            />
            <label>
              <span className="mb-2 block text-sm font-semibold text-gray-700">Analytics sampling</span>
              <select
                value={preferences.analyticsSampling}
                onChange={(event) => updatePreference('analyticsSampling', event.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm font-medium text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              >
                <option value="standard">Standard</option>
                <option value="high-fidelity">High fidelity</option>
                <option value="minimal">Minimal</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
            <Bell className="text-orange-500" size={22} />
          </div>
          <div className="space-y-4">
            <Toggle
              label="Traffic spike alerts"
              description="Notify when a link starts receiving unusual traffic."
              checked={preferences.emailAlerts}
              onChange={(checked) => updatePreference('emailAlerts', checked)}
            />
            <Toggle
              label="Weekly performance digest"
              description="Summarize clicks, top links, and attribution changes."
              checked={preferences.weeklyDigest}
              onChange={(checked) => updatePreference('weeklyDigest', checked)}
            />
            <Toggle
              label="Product update emails"
              description="Occasional release notes and platform changes."
              checked={preferences.productUpdates}
              onChange={(checked) => updatePreference('productUpdates', checked)}
            />
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Security</h2>
            <Shield className="text-orange-500" size={22} />
          </div>
          <div className="space-y-4">
            <ActionRow
              icon={KeyRound}
              title="Access token"
              description="Stored in browser localStorage for authenticated API calls."
              actionLabel="Sign out"
              onAction={logoutEverywhere}
              danger
            />
            <ActionRow
              icon={Download}
              title="Export settings"
              description="Download your local preferences and runtime configuration."
              actionLabel="Export"
              onAction={exportSettings}
            />
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Developer Diagnostics</h2>
          <Code2 className="text-orange-500" size={22} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ReadonlyField label="API base URL" value={API_BASE_URL} />
          <ReadonlyField label="Short URL base" value={SHORT_URL_BASE} />
          <ReadonlyField label="Auth token" value={localStorage.getItem('access_token') ? 'Present' : 'Missing'} />
          <ReadonlyField label="Refresh token" value={localStorage.getItem('refresh_token') ? 'Present' : 'Missing'} />
        </div>
      </section>
    </motion.div>
  )
}

function ReadonlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold uppercase text-gray-500">{label}</p>
      <p className="break-all rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-medium text-gray-900">
        {value}
      </p>
    </div>
  )
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-gray-200 p-4 transition hover:bg-gray-50">
      <span>
        <span className="block text-sm font-semibold text-gray-900">{label}</span>
        <span className="mt-1 block text-sm text-gray-500">{description}</span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-5 w-5 rounded border-gray-300 accent-orange-600"
      />
    </label>
  )
}

function ActionRow({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  danger = false,
}: {
  icon: typeof KeyRound
  title: string
  description: string
  actionLabel: string
  onAction: () => void
  danger?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 p-4">
      <div className="flex min-w-0 items-start gap-3">
        <div className="rounded-lg bg-gray-100 p-2 text-gray-700">
          <Icon size={18} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-900">{title}</p>
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>
      </div>
      <button
        onClick={onAction}
        className={`shrink-0 rounded-lg px-3 py-2 text-sm font-semibold transition ${
          danger
            ? 'bg-red-50 text-red-700 hover:bg-red-100'
            : 'bg-gray-900 text-white hover:bg-gray-800'
        }`}
      >
        {actionLabel}
      </button>
    </div>
  )
}
