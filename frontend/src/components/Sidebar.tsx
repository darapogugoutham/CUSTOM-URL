import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Home,
  Link as LinkIcon,
  BarChart3,
  Settings,
  LogOut,
} from 'lucide-react'
import { useAuthStore } from '@/store/store'
import { clearAuthTokens } from '@/lib/auth'

export default function Sidebar() {
  const location = useLocation()
  const { clearAuth } = useAuthStore()

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: Home },
    { path: '/create-link', label: 'Create Link', icon: LinkIcon },
    { path: '/my-links', label: 'My Links', icon: LinkIcon },
    { path: '/analytics', label: 'Analytics', icon: BarChart3 },
    { path: '/settings', label: 'Settings', icon: Settings },
  ]

  const handleLogout = () => {
    clearAuthTokens()
    clearAuth()
    window.location.href = '/login'
  }

  return (
    <motion.aside
      initial={{ x: -250 }}
      animate={{ x: 0 }}
      className="w-64 bg-white border-r border-gray-200 h-screen fixed left-0 top-0 p-6 overflow-y-auto"
    >
      {/* Logo */}
      <div className="flex items-center gap-2 mb-8">
        <div className="w-8 h-8 bg-gradient-to-br from-orange-600 to-red-600 rounded-lg flex items-center justify-center">
          <span className="text-xs font-bold text-white">CS</span>
        </div>
        <span className="text-xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Custom URL</span>
      </div>

      {/* Menu */}
      <nav className="space-y-2 mb-8">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-orange-50 text-orange-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-red-50 hover:text-red-600 transition-all mt-auto"
      >
        <LogOut size={20} />
        <span>Logout</span>
      </button>
    </motion.aside>
  )
}
