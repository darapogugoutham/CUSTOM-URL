import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { User, AtSign, Mail, Lock, Eye, EyeOff, AlertCircle, Loader, Check, BarChart3, Link } from 'lucide-react'
import { authService } from '@/services/auth'
import { setAuthTokens } from '@/lib/auth'
import { useAuthStore } from '@/store/store'
import AuroraBackground from '@/components/AuroraBackground'
import ParticleSystem from '@/components/ParticleSystem'

type Strength = 'weak' | 'fair' | 'good' | 'strong' | null

export default function Register() {
  const navigate = useNavigate()
  const { setTokens } = useAuthStore()
  const [formData, setFormData] = useState({
    full_name: '',
    username: '',
    email: '',
    password: '',
    confirm_password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [passwordStrength, setPasswordStrength] = useState<Strength>(null)

  const calcStrength = (pwd: string): Strength => {
    if (!pwd) return null
    if (pwd.length < 8) return 'weak'
    const checks = [/[A-Z]/, /[a-z]/, /[0-9]/, /[!@#$%^&*]/].filter(r => r.test(pwd)).length
    if (checks <= 1) return 'weak'
    if (checks === 2) return 'fair'
    if (checks === 3) return 'good'
    return 'strong'
  }

  const strengthMeta: Record<NonNullable<Strength>, { label: string; color: string; barClass: string; width: string }> = {
    weak:   { label: 'Weak',   color: 'text-red-500',    barClass: 'bg-red-500',    width: 'w-1/4' },
    fair:   { label: 'Fair',   color: 'text-yellow-500', barClass: 'bg-yellow-500', width: 'w-1/2' },
    good:   { label: 'Good',   color: 'text-blue-500',   barClass: 'bg-blue-500',   width: 'w-3/4' },
    strong: { label: 'Strong', color: 'text-green-500',  barClass: 'bg-green-500',  width: 'w-full' },
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (name === 'password') setPasswordStrength(calcStrength(value))
  }

  const passwordsMatch = formData.confirm_password.length > 0 && formData.password === formData.confirm_password
  const passwordsMismatch = formData.confirm_password.length > 0 && formData.password !== formData.confirm_password

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (formData.password !== formData.confirm_password) { setError('Passwords do not match'); return }
    if (formData.password.length < 8) { setError('Password must be at least 8 characters'); return }
    setLoading(true)
    try {
      await authService.register({
        full_name: formData.full_name,
        username: formData.username,
        email: formData.email,
        password: formData.password,
      })
      const loginResponse = await authService.login({ email: formData.email, password: formData.password })
      setAuthTokens(loginResponse.access_token, loginResponse.refresh_token)
      setTokens(loginResponse.access_token, loginResponse.refresh_token)
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Registration failed. Please try again.')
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

  const steps = ['Account', 'Profile', 'Done']

  const floatingLabel = 'absolute top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none transition-all duration-200 peer-focus:top-3 peer-focus:text-[10px] peer-focus:text-orange-500 peer-focus:-translate-y-0 peer-[:not(:placeholder-shown)]:top-3 peer-[:not(:placeholder-shown)]:text-[10px] peer-[:not(:placeholder-shown)]:text-gray-400 peer-[:not(:placeholder-shown)]:-translate-y-0'

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      {/* ── Left dark panel ── */}
      <div className="hidden lg:flex lg:w-[55%] relative flex-col items-start justify-center px-16 overflow-hidden bg-[#0D0D0F]">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <AuroraBackground />
        <ParticleSystem />

        {/* Floating glass card — top right */}
        <motion.div
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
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
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }}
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
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="flex items-center gap-3 mb-14 logo-bob"
          >
            <div className="relative logo-pulse">
              <div className="w-11 h-11 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/40">
                <span className="text-sm font-black text-white">CS</span>
              </div>
            </div>
            <span className="text-xl font-black text-white tracking-tight">Custom URL</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}
            className="mb-12"
          >
            <h1 className="text-[3.25rem] font-black text-white mb-4 leading-[1.06]">
              Custom links.<br />
              <span className="bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">
                Real insights.
              </span>
            </h1>
            <p className="text-[0.9375rem] text-white/45 leading-relaxed max-w-sm">
              Create branded URLs and track every interaction.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="space-y-3"
          >
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.07 }}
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
      <div className="w-full lg:w-[45%] flex items-center justify-center px-8 bg-white overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}
          className="w-full max-w-[420px] py-10"
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
              <span className="text-xs font-black text-white">CS</span>
            </div>
            <span className="text-lg font-black bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Custom URL</span>
          </div>

          {/* Step progress indicator */}
          <div className="flex items-center gap-2 mb-7">
            {steps.map((step, i) => (
              <React.Fragment key={i}>
                <div className="flex items-center gap-1.5">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${i === 0 ? 'bg-orange-500 text-white shadow-sm shadow-orange-500/40' : 'bg-gray-100 text-gray-400'}`}>
                    {i + 1}
                  </div>
                  <span className={`text-xs font-medium ${i === 0 ? 'text-gray-700' : 'text-gray-400'}`}>{step}</span>
                </div>
                {i < steps.length - 1 && <div className="flex-1 h-px bg-gray-200" />}
              </React.Fragment>
            ))}
          </div>

          {/* Header */}
          <div className="mb-6">
            <h2 className="text-[1.75rem] font-black text-gray-900 mb-1 tracking-tight">Create your account</h2>
            <p className="text-sm text-gray-400">Get started free — no credit card required</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">

            {/* Name + Username — 2-column grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10" size={15} strokeWidth={2} style={{ color: formData.full_name ? '#6B7280' : '#9CA3AF' }} />
                <input
                  id="full_name" type="text" name="full_name" value={formData.full_name}
                  onChange={handleChange} placeholder=" "
                  className="peer w-full pl-9 pr-3 pt-6 pb-2 border-2 border-gray-200 rounded-xl text-gray-900 text-sm focus:outline-none focus:border-orange-500 transition-all bg-white"
                  required
                />
                <label htmlFor="full_name" className={`left-9 ${floatingLabel}`}>Full Name</label>
              </div>
              <div className="relative">
                <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10" size={15} strokeWidth={2} style={{ color: formData.username ? '#6B7280' : '#9CA3AF' }} />
                <input
                  id="username" type="text" name="username" value={formData.username}
                  onChange={handleChange} placeholder=" "
                  className="peer w-full pl-9 pr-3 pt-6 pb-2 border-2 border-gray-200 rounded-xl text-gray-900 text-sm focus:outline-none focus:border-orange-500 transition-all bg-white"
                  required
                />
                <label htmlFor="username" className={`left-9 ${floatingLabel}`}>Username</label>
              </div>
            </div>

            {/* Email */}
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" size={16} strokeWidth={2} style={{ color: formData.email ? '#6B7280' : '#9CA3AF' }} />
              <input
                id="reg-email" type="email" name="email" value={formData.email}
                onChange={handleChange} placeholder=" "
                className="peer w-full pl-10 pr-3 pt-6 pb-2 border-2 border-gray-200 rounded-xl text-gray-900 text-sm focus:outline-none focus:border-orange-500 transition-all bg-white"
                required
              />
              <label htmlFor="reg-email" className={`left-10 ${floatingLabel}`}>Email address</label>
            </div>

            {/* Password + strength bar */}
            <div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" size={16} strokeWidth={2} style={{ color: formData.password ? '#6B7280' : '#9CA3AF' }} />
                <input
                  id="reg-password" type={showPassword ? 'text' : 'password'} name="password" value={formData.password}
                  onChange={handleChange} placeholder=" "
                  className="peer w-full pl-10 pr-10 pt-6 pb-2 border-2 border-gray-200 rounded-xl text-gray-900 text-sm focus:outline-none focus:border-orange-500 transition-all bg-white"
                  required
                />
                <label htmlFor="reg-password" className={`left-10 ${floatingLabel}`}>Password</label>
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors z-10">
                  {showPassword ? <EyeOff size={15} strokeWidth={2} /> : <Eye size={15} strokeWidth={2} />}
                </button>
              </div>
              <AnimatePresence>
                {passwordStrength && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-2 space-y-1">
                    <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                      <motion.div layout className={`h-full rounded-full transition-all duration-500 ${strengthMeta[passwordStrength].barClass} ${strengthMeta[passwordStrength].width}`} />
                    </div>
                    <p className={`text-[11px] font-semibold ${strengthMeta[passwordStrength].color}`}>
                      {strengthMeta[passwordStrength].label} password
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Confirm Password + match indicator */}
            <div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" size={16} strokeWidth={2} style={{ color: formData.confirm_password ? '#6B7280' : '#9CA3AF' }} />
                <input
                  id="confirm_password" type={showConfirmPassword ? 'text' : 'password'} name="confirm_password" value={formData.confirm_password}
                  onChange={handleChange} placeholder=" "
                  className={`peer w-full pl-10 pr-10 pt-6 pb-2 border-2 rounded-xl text-gray-900 text-sm focus:outline-none transition-all bg-white ${passwordsMismatch ? 'border-red-400 focus:border-red-400' : passwordsMatch ? 'border-green-400 focus:border-green-400' : 'border-gray-200 focus:border-orange-500'}`}
                  required
                />
                <label htmlFor="confirm_password" className={`left-10 ${floatingLabel}`}>Confirm Password</label>
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors z-10">
                  {showConfirmPassword ? <EyeOff size={15} strokeWidth={2} /> : <Eye size={15} strokeWidth={2} />}
                </button>
              </div>
              <AnimatePresence>
                {(passwordsMatch || passwordsMismatch) && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className={`text-[11px] font-semibold mt-1.5 flex items-center gap-1 ${passwordsMatch ? 'text-green-500' : 'text-red-500'}`}
                  >
                    {passwordsMatch ? <><Check size={10} strokeWidth={3} /> Passwords match</> : 'Passwords do not match'}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Error */}
            {error && (
              <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex gap-2 items-start bg-red-50 border border-red-200 rounded-xl p-3">
                <AlertCircle size={14} className="text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs font-medium text-red-600">{error}</p>
              </motion.div>
            )}

            {/* Submit */}
            <button
              type="submit" disabled={loading}
              className="w-full relative overflow-hidden bg-gradient-to-r from-orange-500 to-red-600 text-white font-semibold py-3.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-1 flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 btn-lift btn-shine"
            >
              {loading && <Loader size={16} className="animate-spin" />}
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <div className="mt-5 text-center space-y-1.5">
            <p className="text-[11px] text-gray-400">
              By creating an account you agree to our{' '}
              <a href="#" className="underline hover:text-gray-600 transition-colors">Terms</a>
              {' '}and{' '}
              <a href="#" className="underline hover:text-gray-600 transition-colors">Privacy Policy</a>.
            </p>
            <p className="text-sm text-gray-400">
              Already have an account?{' '}
              <a href="/login" className="font-semibold text-orange-600 hover:text-orange-700 transition-colors">Sign in</a>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
