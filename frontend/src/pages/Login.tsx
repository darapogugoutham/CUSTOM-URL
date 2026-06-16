import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, AlertCircle, Loader, Check, BarChart3, Link } from 'lucide-react'
import { authService } from '@/services/auth'
import { setAuthTokens } from '@/lib/auth'
import { useAuthStore } from '@/store/store'
import AuroraBackground from '@/components/AuroraBackground'
import ParticleSystem from '@/components/ParticleSystem'

export default function Login() {
  const navigate = useNavigate()
  const { setTokens } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await authService.login({ email, password })
      setAuthTokens(response.access_token, response.refresh_token)
      setTokens(response.access_token, response.refresh_token)
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const features = [
    { title: 'Custom branded URLs' },
    { title: 'Real-time click analytics' },
    { title: 'QR code generation' },
    { title: 'Campaign link tracking' },
  ]

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      {/* ── Left panel: dark + aurora ── */}
      <div className="hidden lg:flex lg:w-[55%] relative flex-col items-start justify-center px-16 overflow-hidden bg-[#0D0D0F]">

        {/* Mesh grid overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* Aurora canvas + particles */}
        <AuroraBackground />
        <ParticleSystem />

        {/* Floating glass card — top right */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="absolute top-16 right-8 w-52 glass-card-1 backdrop-blur-md bg-white/[0.06] border border-white/10 rounded-2xl p-4 shadow-xl"
        >
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-7 h-7 rounded-lg bg-orange-500/20 flex items-center justify-center">
              <BarChart3 size={14} className="text-orange-400" />
            </div>
            <span className="text-white/50 text-xs font-medium">Total Clicks</span>
          </div>
          <p className="text-2xl font-black text-white">24,891</p>
          <p className="text-xs text-green-400 mt-1 font-medium">↑ 12% this week</p>
        </motion.div>

        {/* Floating glass card — bottom right */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75 }}
          className="absolute bottom-20 right-12 w-44 glass-card-2 backdrop-blur-md bg-white/[0.06] border border-white/10 rounded-2xl p-4 shadow-xl"
        >
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-7 h-7 rounded-lg bg-orange-500/20 flex items-center justify-center">
              <Link size={14} className="text-orange-400" />
            </div>
            <span className="text-white/50 text-xs font-medium">Active Links</span>
          </div>
          <p className="text-2xl font-black text-white">147</p>
        </motion.div>

        {/* Main content */}
        <div className="relative z-10 w-full max-w-md">

          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3 mb-14 logo-bob"
          >
            <div className="relative logo-pulse">
              <div className="w-11 h-11 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/40">
                <span className="text-sm font-black text-white">CS</span>
              </div>
            </div>
            <span className="text-xl font-black text-white tracking-tight">Custom URL</span>
          </motion.div>

          {/* Hero */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="mb-12"
          >
            <h1 className="text-[3.25rem] font-black text-white mb-4 leading-[1.06]">
              Custom links.<br />
              <span className="bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">
                Real insights.
              </span>
            </h1>
            <p className="text-[0.9375rem] text-white/45 leading-relaxed max-w-sm">
              Create branded URLs and track every interaction with powerful analytics.
            </p>
          </motion.div>

          {/* Feature list with orange filled squares */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-3"
          >
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.07 }}
                className="flex items-center gap-3"
              >
                <div className="w-5 h-5 rounded bg-orange-500 flex items-center justify-center flex-shrink-0 shadow-sm shadow-orange-500/50">
                  <Check size={11} className="text-white stroke-[3]" />
                </div>
                <span className="text-sm text-white/70 font-medium">{feature.title}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* ── Right panel: form ── */}
      <div className="w-full lg:w-[45%] flex items-center justify-center px-8 bg-white">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-[400px]"
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
              <span className="text-xs font-black text-white">CS</span>
            </div>
            <span className="text-lg font-black bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
              Custom URL
            </span>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-black text-gray-900 mb-1.5 tracking-tight">Welcome back</h2>
            <p className="text-sm text-gray-400">Sign in to your account to continue</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Email — floating label */}
            <div className="relative">
              <Mail
                className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors z-10 peer-focus:text-orange-500"
                size={16}
                strokeWidth={2}
                style={{ color: email ? '#6B7280' : '#9CA3AF' }}
              />
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder=" "
                className="peer w-full pl-10 pr-3 pt-6 pb-2 border-2 border-gray-200 rounded-xl text-gray-900 text-sm focus:outline-none focus:border-orange-500 transition-all bg-white"
                  required
                />
              <label
                htmlFor="login-email"
                className="absolute left-10 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none transition-all duration-200
                  peer-focus:top-3 peer-focus:text-[10px] peer-focus:text-orange-500 peer-focus:-translate-y-0
                  peer-[:not(:placeholder-shown)]:top-3 peer-[:not(:placeholder-shown)]:text-[10px] peer-[:not(:placeholder-shown)]:text-gray-400 peer-[:not(:placeholder-shown)]:-translate-y-0"
              >
                Email address
              </label>
            </div>

            {/* Password — floating label */}
            <div className="relative">
              <Lock
                className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors z-10"
                size={16}
                strokeWidth={2}
                style={{ color: password ? '#6B7280' : '#9CA3AF' }}
              />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder=" "
                className="peer w-full pl-10 pr-10 pt-6 pb-2 border-2 border-gray-200 rounded-xl text-gray-900 text-sm focus:outline-none focus:border-orange-500 transition-all bg-white"
                  required
                />
              <label
                htmlFor="login-password"
                className="absolute left-10 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none transition-all duration-200
                  peer-focus:top-3 peer-focus:text-[10px] peer-focus:text-orange-500 peer-focus:-translate-y-0
                  peer-[:not(:placeholder-shown)]:top-3 peer-[:not(:placeholder-shown)]:text-[10px] peer-[:not(:placeholder-shown)]:text-gray-400 peer-[:not(:placeholder-shown)]:-translate-y-0"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors z-10"
              >
                {showPassword ? <EyeOff size={16} strokeWidth={2} /> : <Eye size={16} strokeWidth={2} />}
              </button>
            </div>

            {/* Error */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-2 items-start bg-red-50 border border-red-200 rounded-xl p-3"
              >
                <AlertCircle size={15} className="text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs font-medium text-red-600">{error}</p>
              </motion.div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full relative overflow-hidden bg-gradient-to-r from-orange-500 to-red-600 text-white font-semibold py-3.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2 flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 btn-lift btn-shine"
            >
              {loading && <Loader size={16} className="animate-spin" />}
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-400">
            Don't have an account?{' '}
            <a href="/register" className="font-semibold text-orange-600 hover:text-orange-700 transition-colors">
              Create one free
            </a>
          </p>
        </motion.div>
      </div>
    </div>
  )
}

