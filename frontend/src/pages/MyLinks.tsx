import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, Copy, Share2, Eye, Edit, Trash2 } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { formatShortURL, urlService, type Dashboard } from '@/services/url'
import { getAccessToken } from '@/lib/auth'

export default function MyLinks() {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchParams] = useSearchParams()

  useEffect(() => {
    setSearchTerm(searchParams.get('search') ?? '')
  }, [searchParams])

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = getAccessToken()
        if (token) {
          const data = await urlService.getDashboard()
          setDashboard(data)
        }
      } catch (error) {
        console.error('Failed to fetch links:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [])

  if (loading) {
    return <div className="text-center py-12 text-gray-600 font-medium">Loading links...</div>
  }

  const filteredLinks = dashboard?.recent_links.filter(link =>
    link.long_url.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (link.short_code ?? '').toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      {/* Header */}
      <div>
        <h1 className="text-4xl font-black text-gray-900 mb-2">My Links</h1>
        <p className="text-lg text-gray-600">View and manage all your shortened URLs</p>
      </div>

      {/* Search & Filter */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-3.5 text-gray-400 stroke-[2]" size={20} />
          <input
            type="text"
            placeholder="Search links..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100 transition"
          />
        </div>
        <button className="px-6 py-3.5 bg-white border-2 border-gray-200 rounded-xl text-gray-900 font-medium hover:border-orange-300 transition flex items-center gap-2">
          <Filter size={20} />
          Filter
        </button>
      </div>

      {/* Links Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {filteredLinks.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">Original URL</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">Short URL</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">Clicks</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">Created</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLinks.map((link) => (
                  <tr key={link.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td className="py-4 px-6 text-sm text-gray-900 truncate max-w-xs">{link.long_url}</td>
                    <td className="py-4 px-6 font-mono text-sm font-semibold text-orange-600">
                      {formatShortURL(link.short_code)}
                    </td>
                    <td className="py-4 px-6 font-semibold text-gray-900">{link.total_clicks}</td>
                    <td className="py-4 px-6 text-sm text-gray-600">
                      {new Date(link.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 flex gap-2">
                      <button className="p-2 hover:bg-orange-50 text-gray-600 hover:text-orange-600 rounded-lg transition">
                        <Copy size={18} />
                      </button>
                      <button className="p-2 hover:bg-orange-50 text-gray-600 hover:text-orange-600 rounded-lg transition">
                        <Share2 size={18} />
                      </button>
                      <button className="p-2 hover:bg-orange-50 text-gray-600 hover:text-orange-600 rounded-lg transition">
                        <Eye size={18} />
                      </button>
                      <button className="p-2 hover:bg-orange-50 text-gray-600 hover:text-orange-600 rounded-lg transition">
                        <Edit size={18} />
                      </button>
                      <button className="p-2 hover:bg-red-50 text-gray-600 hover:text-red-600 rounded-lg transition">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600 font-medium">
              {searchTerm ? 'No links match your search' : 'No links created yet'}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  )
}
