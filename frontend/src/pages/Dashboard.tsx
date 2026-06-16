import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link, Plus, QrCode, Upload, Copy, Eye, Clock, MapPin } from 'lucide-react'
import { formatShortURL, urlService, type Dashboard } from '@/services/url'
import { getAccessToken } from '@/lib/auth'
import { useNavigate } from 'react-router-dom'

export default function DashboardPage() {
  const navigate = useNavigate()
  const [dashboard, setDashboard] = useState<Dashboard | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = getAccessToken()
        if (token) {
          const data = await urlService.getDashboard()
          setDashboard(data)
        }
      } catch (error) {
        console.error('Failed to fetch dashboard:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [])

  if (loading) {
    return <div className="text-center py-12 text-gray-600 font-medium">Loading dashboard...</div>
  }

  if (!dashboard) {
    return <div className="text-center py-12 text-gray-600 font-medium">Failed to load dashboard</div>
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Header */}
      <motion.section variants={itemVariants}>
        <h1 className="text-4xl font-black text-gray-900 mb-2">Dashboard</h1>
        <p className="text-lg text-gray-600">Manage your links and track performance</p>
      </motion.section>

      {/* Quick Actions */}
      <motion.section variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => navigate('/create-link')}
          className="bg-white rounded-xl border border-gray-200 p-6 hover:border-orange-300 hover:shadow-lg transition"
        >
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 bg-orange-50 rounded-lg">
              <Plus size={24} className="text-orange-600" />
            </div>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Create New Link</h3>
          <p className="text-sm text-gray-600 mt-1">Generate custom or random URLs</p>
        </button>

        <button
          onClick={() => navigate('/create-link')}
          className="bg-white rounded-xl border border-gray-200 p-6 hover:border-orange-300 hover:shadow-lg transition"
        >
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <QrCode size={24} className="text-blue-600" />
            </div>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Generate QR Code</h3>
          <p className="text-sm text-gray-600 mt-1">Create QR codes for sharing</p>
        </button>

        <button className="bg-white rounded-xl border border-gray-200 p-6 hover:border-orange-300 hover:shadow-lg transition">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 bg-green-50 rounded-lg">
              <Upload size={24} className="text-green-600" />
            </div>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Import Links</h3>
          <p className="text-sm text-gray-600 mt-1">Bulk import from CSV or JSON</p>
        </button>
      </motion.section>

      {/* Stats Row */}
      <motion.section variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Total Links</p>
          <p className="text-4xl font-black text-gray-900">{dashboard.stats.total_links}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Total Clicks</p>
          <p className="text-4xl font-black text-gray-900">{dashboard.stats.total_clicks}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Avg CTR</p>
          <p className="text-4xl font-black text-gray-900">{dashboard.stats.average_ctr}%</p>
        </div>
      </motion.section>

      {/* Two Column Layout */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Links */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Recent Links</h2>
          {dashboard.recent_links.length > 0 ? (
            <div className="space-y-4">
              {dashboard.recent_links.slice(0, 5).map((link) => (
                <div key={link.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">{link.long_url}</p>
                    <p className="text-xs text-orange-600 font-mono mt-1">{formatShortURL(link.short_code)}</p>
                  </div>
                  <div className="flex items-center gap-3 ml-4">
                    <div className="text-right">
                      <p className="text-lg font-black text-gray-900">{link.total_clicks}</p>
                      <p className="text-xs text-gray-500">clicks</p>
                    </div>
                    <button className="p-2 hover:bg-white rounded-lg transition text-gray-600 hover:text-orange-600">
                      <Copy size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Link size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600 font-medium">No links created yet</p>
              <button
                onClick={() => navigate('/create-link')}
                className="mt-4 px-4 py-2 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition"
              >
                Create Your First Link
              </button>
            </div>
          )}
        </div>

        {/* Top Performing Link */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Top Performing</h2>
          {dashboard.top_links.length > 0 ? (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-2">Short URL</p>
                <p className="text-sm font-mono font-semibold text-orange-600 break-all">
                  {formatShortURL(dashboard.top_links[0].short_code)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-2">Clicks</p>
                <p className="text-3xl font-black text-gray-900">{dashboard.top_links[0].total_clicks}</p>
              </div>
              <button className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white font-semibold py-3 rounded-lg hover:shadow-lg transition shadow-md shadow-orange-600/20">
                View Details
              </button>
            </div>
          ) : (
            <p className="text-gray-500 font-medium text-center py-8">Create links to see analytics</p>
          )}
        </div>
      </motion.div>

      {/* Recent Activity */}
      {dashboard.recent_links.length > 0 && (
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Recent Activity</h2>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-b-0">
                <div className="p-2 bg-orange-50 rounded-lg flex-shrink-0">
                  <Eye size={18} className="text-orange-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {dashboard.recent_links[i % dashboard.recent_links.length]?.short_code} link clicked
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-600">
                    <div className="flex items-center gap-1">
                      <Clock size={14} />
                      <span>{i === 0 ? '2 minutes' : i === 1 ? '1 hour' : '3 hours'} ago</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin size={14} />
                      <span>{i === 0 ? 'Texas, USA' : i === 1 ? 'California, USA' : 'New York, USA'}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
