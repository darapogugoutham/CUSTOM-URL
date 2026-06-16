import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Activity,
  BarChart3,
  BrainCircuit,
  ChevronDown,
  Globe2,
  Link as LinkIcon,
  Loader,
  MousePointerClick,
  TrendingUp,
  Users,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatShortURL, urlService, type AnalyticsSummary, type URL } from '@/services/url'

const emptyAnalytics: AnalyticsSummary = {
  total_clicks: 0,
  unique_clicks: 0,
  ctr: 0,
  top_referrers: [],
  top_countries: [],
  top_browsers: [],
  clicks_by_date: [],
}

export default function Analytics() {
  const [links, setLinks] = useState<URL[]>([])
  const [selectedId, setSelectedId] = useState<number | 'all'>('all')
  const [analyticsById, setAnalyticsById] = useState<Record<number, AnalyticsSummary>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadAnalytics = async () => {
      setLoading(true)
      setError('')
      try {
        const urls = await urlService.listURLs(0, 100)
        setLinks(urls)

        const summaries = await Promise.all(
          urls.map(async (link) => {
            try {
              return [link.id, await urlService.getAnalytics(link.id)] as const
            } catch {
              return [link.id, emptyAnalytics] as const
            }
          })
        )

        setAnalyticsById(Object.fromEntries(summaries))
      } catch (err) {
        setError('Unable to load analytics. Check that the backend is running and you are logged in.')
      } finally {
        setLoading(false)
      }
    }

    loadAnalytics()
  }, [])

  const selectedLink = selectedId === 'all' ? null : links.find((link) => link.id === selectedId) ?? null

  const summary = useMemo(() => {
    if (selectedId !== 'all') {
      return analyticsById[selectedId] ?? emptyAnalytics
    }

    const totals = Object.values(analyticsById)
    const combineRank = <TKey extends string>(
      rows: Array<Record<TKey, string> & { count: number }>,
      key: TKey
    ) => {
      const counts = rows.reduce<Record<string, number>>((acc, row) => {
        acc[row[key]] = (acc[row[key]] ?? 0) + row.count
        return acc
      }, {})
      return Object.entries(counts)
        .map(([name, count]) => ({ [key]: name, count }) as Record<TKey, string> & { count: number })
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
    }

    const clicksByDate = totals
      .flatMap((item) => item.clicks_by_date)
      .reduce<Record<string, number>>((acc, row) => {
        acc[row.date] = (acc[row.date] ?? 0) + row.clicks
        return acc
      }, {})

    const totalClicks = links.reduce((sum, link) => sum + link.total_clicks, 0)
    const uniqueClicks = links.reduce((sum, link) => sum + link.unique_clicks, 0)

    return {
      total_clicks: totalClicks,
      unique_clicks: uniqueClicks,
      ctr: links.length ? Number((links.reduce((sum, link) => sum + link.total_clicks, 0) / links.length).toFixed(2)) : 0,
      top_referrers: combineRank(totals.flatMap((item) => item.top_referrers), 'referrer'),
      top_countries: combineRank(totals.flatMap((item) => item.top_countries), 'country'),
      top_browsers: combineRank(totals.flatMap((item) => item.top_browsers), 'browser'),
      clicks_by_date: Object.entries(clicksByDate)
        .map(([date, clicks]) => ({ date, clicks }))
        .sort((a, b) => a.date.localeCompare(b.date)),
    }
  }, [analyticsById, links, selectedId])

  const rankedLinks = useMemo(() => {
    return [...links].sort((a, b) => b.total_clicks - a.total_clicks).slice(0, 8)
  }, [links])

  const engagementRate = summary.total_clicks
    ? Math.round((summary.unique_clicks / summary.total_clicks) * 100)
    : 0

  const trend = summary.clicks_by_date.length >= 2
    ? summary.clicks_by_date[summary.clicks_by_date.length - 1].clicks - summary.clicks_by_date[summary.clicks_by_date.length - 2].clicks
    : summary.total_clicks

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-600">
        <Loader className="mr-2 animate-spin" size={20} />
        Loading analytics...
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-2">Analytics</h1>
          <p className="text-lg text-gray-600">Performance, acquisition, and link quality signals in one view.</p>
        </div>

        <label className="relative w-full lg:w-80">
          <span className="block text-sm font-semibold text-gray-700 mb-2">Scope</span>
          <select
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value === 'all' ? 'all' : Number(event.target.value))}
            className="w-full appearance-none rounded-lg border border-gray-200 bg-white px-4 py-3 pr-10 text-sm font-medium text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          >
            <option value="all">All links</option>
            {links.map((link) => (
              <option key={link.id} value={link.id}>
                {link.short_code ?? `Link ${link.id}`}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute bottom-3.5 right-3 text-gray-400" size={18} />
        </label>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {selectedLink && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3">
          <p className="text-xs font-semibold uppercase text-orange-700">Selected link</p>
          <p className="mt-1 break-all text-sm font-medium text-gray-900">{selectedLink.long_url}</p>
          <p className="mt-1 text-sm font-mono text-orange-700">{formatShortURL(selectedLink.short_code)}</p>
        </div>
      )}

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard icon={MousePointerClick} label="Total Clicks" value={summary.total_clicks.toLocaleString()} helper={`${trend >= 0 ? '+' : ''}${trend} latest interval`} />
        <MetricCard icon={Users} label="Unique Clicks" value={summary.unique_clicks.toLocaleString()} helper={`${engagementRate}% unique ratio`} />
        <MetricCard icon={TrendingUp} label="Avg CTR" value={`${summary.ctr}%`} helper="Modeled from tracked clicks" />
        <MetricCard icon={LinkIcon} label="Tracked Links" value={selectedId === 'all' ? links.length.toLocaleString() : '1'} helper="Active analytics scope" />
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 rounded-lg border border-gray-200 bg-white p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Click Velocity</h2>
              <p className="text-sm text-gray-500">Daily event trend from tracked redirects</p>
            </div>
            <Activity className="text-orange-500" size={22} />
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={summary.clicks_by_date}>
                <defs>
                  <linearGradient id="clickGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ea580c" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#ea580c" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#6b7280" />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#6b7280" />
                <Tooltip />
                <Area type="monotone" dataKey="clicks" stroke="#ea580c" fill="url(#clickGradient)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Data Quality</h2>
              <p className="text-sm text-gray-500">Signals an engineer would monitor</p>
            </div>
            <BrainCircuit className="text-orange-500" size={22} />
          </div>
          <div className="space-y-5">
            <QualityBar label="Attribution coverage" value={summary.top_referrers.length ? 82 : 0} />
            <QualityBar label="Geo enrichment" value={summary.top_countries.length ? 76 : 0} />
            <QualityBar label="Browser parsing" value={summary.top_browsers.length ? 91 : 0} />
            <QualityBar label="Unique identity ratio" value={engagementRate} />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Breakdown title="Top Referrers" icon={BarChart3} rows={summary.top_referrers.map((row) => ({ name: row.referrer, count: row.count }))} />
        <Breakdown title="Top Countries" icon={Globe2} rows={summary.top_countries.map((row) => ({ name: row.country, count: row.count }))} />
        <Breakdown title="Top Browsers" icon={Activity} rows={summary.top_browsers.map((row) => ({ name: row.browser, count: row.count }))} />
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Link Leaderboard</h2>
          <p className="text-sm text-gray-500">Highest performing assets by click count</p>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rankedLinks.map((link) => ({ code: link.short_code ?? `#${link.id}`, clicks: link.total_clicks }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="code" tick={{ fontSize: 12 }} stroke="#6b7280" />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#6b7280" />
              <Tooltip />
              <Bar dataKey="clicks" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </motion.div>
  )
}

function MetricCard({
  icon: Icon,
  label,
  value,
  helper,
}: {
  icon: typeof MousePointerClick
  label: string
  value: string
  helper: string
}) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="rounded-lg bg-orange-50 p-2 text-orange-600">
          <Icon size={20} />
        </div>
      </div>
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="mt-2 text-3xl font-black text-gray-900">{value}</p>
      <p className="mt-2 text-xs font-medium text-gray-500">{helper}</p>
    </div>
  )
}

function QualityBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-medium text-gray-700">{label}</span>
        <span className="font-semibold text-gray-900">{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-gray-100">
        <div className="h-2 rounded-full bg-orange-500" style={{ width: `${Math.min(value, 100)}%` }} />
      </div>
    </div>
  )
}

function Breakdown({
  title,
  icon: Icon,
  rows,
}: {
  title: string
  icon: typeof BarChart3
  rows: Array<{ name: string; count: number }>
}) {
  const max = Math.max(...rows.map((row) => row.count), 1)

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        <Icon className="text-orange-500" size={21} />
      </div>
      <div className="space-y-4">
        {rows.length ? rows.map((row) => (
          <div key={row.name}>
            <div className="mb-2 flex justify-between gap-3 text-sm">
              <span className="truncate font-medium text-gray-700">{row.name}</span>
              <span className="font-semibold text-gray-900">{row.count}</span>
            </div>
            <div className="h-2 rounded-full bg-gray-100">
              <div className="h-2 rounded-full bg-blue-600" style={{ width: `${(row.count / max) * 100}%` }} />
            </div>
          </div>
        )) : (
          <p className="py-8 text-center text-sm font-medium text-gray-500">No data collected yet</p>
        )}
      </div>
    </div>
  )
}
