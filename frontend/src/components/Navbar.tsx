import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { Bell, Check, LogOut, Plus, Search, Settings, User, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { authService } from '@/services/auth'
import { clearAuthTokens } from '@/lib/auth'
import { useAuthStore } from '@/store/store'

type Notification = {
  id: number
  title: string
  body: string
  time: string
  unread: boolean
}

const initialNotifications: Notification[] = [
  {
    id: 1,
    title: 'Analytics ready',
    body: 'Your link performance dashboard has fresh metrics.',
    time: 'Now',
    unread: true,
  },
  {
    id: 2,
    title: 'QR code tip',
    body: 'Enable QR defaults in Settings for faster link creation.',
    time: 'Today',
    unread: true,
  },
  {
    id: 3,
    title: 'Security reminder',
    body: 'Rotate shared passwords for protected links regularly.',
    time: 'Yesterday',
    unread: false,
  },
]

export default function Navbar() {
  const navigate = useNavigate()
  const { user, setUser, clearAuth } = useAuthStore()
  const [query, setQuery] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications)

  useEffect(() => {
    if (user) return

    authService.me()
      .then(setUser)
      .catch(() => undefined)
  }, [setUser, user])

  const unreadCount = notifications.filter((notification) => notification.unread).length
  const initials = useMemo(() => {
    const source = user?.full_name || user?.username || user?.email || 'User'
    return source
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
  }, [user])

  const handleSearch = (event: FormEvent) => {
    event.preventDefault()
    if (query.trim()) {
      navigate(`/my-links?search=${encodeURIComponent(query.trim())}`)
    }
  }

  const markAllRead = () => {
    setNotifications((items) => items.map((item) => ({ ...item, unread: false })))
  }

  const dismissNotification = (id: number) => {
    setNotifications((items) => items.filter((item) => item.id !== id))
  }

  const logout = () => {
    clearAuthTokens()
    clearAuth()
    navigate('/login')
  }

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur"
    >
      <div className="flex items-center justify-between gap-4 px-8 py-4">
        <form onSubmit={handleSearch} className="hidden md:flex max-w-md flex-1 items-center gap-2 rounded-lg border border-gray-200 bg-gray-100 px-4 py-2">
          <Search size={20} className="text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search links..."
            className="flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-500"
          />
        </form>

        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              onClick={() => {
                setNotificationsOpen((open) => !open)
                setProfileOpen(false)
              }}
              className="relative rounded-lg p-2 text-gray-600 transition hover:bg-gray-100"
              aria-label="Open notifications"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-3 w-80 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Notifications</p>
                    <p className="text-xs text-gray-500">{unreadCount} unread</p>
                  </div>
                  <button onClick={markAllRead} className="rounded-md p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900" aria-label="Mark all as read">
                    <Check size={17} />
                  </button>
                </div>

                <div className="max-h-96 overflow-auto">
                  {notifications.length ? notifications.map((notification) => (
                    <div key={notification.id} className="flex gap-3 border-b border-gray-100 px-4 py-3 last:border-b-0">
                      <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${notification.unread ? 'bg-orange-500' : 'bg-gray-300'}`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-semibold text-gray-900">{notification.title}</p>
                          <button
                            onClick={() => dismissNotification(notification.id)}
                            className="rounded p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                            aria-label="Dismiss notification"
                          >
                            <X size={14} />
                          </button>
                        </div>
                        <p className="mt-1 text-sm text-gray-500">{notification.body}</p>
                        <p className="mt-2 text-xs font-medium text-gray-400">{notification.time}</p>
                      </div>
                    </div>
                  )) : (
                    <p className="px-4 py-10 text-center text-sm font-medium text-gray-500">No notifications</p>
                  )}
                </div>
              </div>
            )}
          </div>

          <Link
            to="/create-link"
            className="hidden items-center gap-2 rounded-lg bg-gradient-to-r from-orange-600 to-red-600 px-4 py-2 font-medium text-white transition hover:shadow-lg md:flex"
          >
            <Plus size={18} />
            Create Link
          </Link>

          <div className="relative">
            <button
              onClick={() => {
                setProfileOpen((open) => !open)
                setNotificationsOpen(false)
              }}
              className="flex items-center gap-2 rounded-lg p-1.5 text-gray-700 transition hover:bg-gray-100"
              aria-label="Open profile menu"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-900 text-xs font-bold text-white">
                {initials}
              </span>
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-3 w-72 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl">
                <div className="border-b border-gray-100 px-4 py-4">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {user?.full_name || user?.username || 'Account'}
                  </p>
                  <p className="truncate text-sm text-gray-500">{user?.email || 'Signed in'}</p>
                </div>

                <div className="p-2">
                  <button
                    onClick={() => {
                      navigate('/settings')
                      setProfileOpen(false)
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                  >
                    <User size={17} />
                    Profile
                  </button>
                  <button
                    onClick={() => {
                      navigate('/settings')
                      setProfileOpen(false)
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                  >
                    <Settings size={17} />
                    Settings
                  </button>
                  <button
                    onClick={logout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-700 transition hover:bg-red-50"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.nav>
  )
}
