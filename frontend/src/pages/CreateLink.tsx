import { useState, type ChangeEvent, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { Link as LinkIcon, Calendar, Lock, QrCode, Check, AlertCircle, Loader } from 'lucide-react'
import { SHORT_URL_BASE, urlService } from '@/services/url'
import { getAccessToken } from '@/lib/auth'

export default function CreateLink() {
  const [linkType, setLinkType] = useState<'auto' | 'custom'>('auto')
  const [formData, setFormData] = useState({
    long_url: '',
    custom_alias: '',
    password: '',
    expiry_date: '',
    generate_qr: false,
  })
  const [loading, setLoading] = useState(false)
  const [checkingAlias, setCheckingAlias] = useState(false)
  const [aliasAvailable, setAliasAvailable] = useState<boolean | null>(null)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')
  const [validationError, setValidationError] = useState('')

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
      if (name === 'custom_alias') {
        setAliasAvailable(null)
      }
    }
  }

  const validateAlias = (alias: string): string | null => {
    if (alias.length < 3) {
      return 'Alias must be at least 3 characters'
    }
    if (!/^[a-zA-Z0-9\-_]+$/.test(alias)) {
      return 'Only letters, numbers, hyphens and underscores allowed'
    }
    return null
  }

  const checkAlias = async () => {
    if (linkType !== 'custom' || !formData.custom_alias) return

    const error = validateAlias(formData.custom_alias)
    if (error) {
      setValidationError(error)
      setAliasAvailable(false)
      return
    }

    setCheckingAlias(true)
    setValidationError('')

    try {
      const response = await urlService.checkAlias(formData.custom_alias)
      setAliasAvailable(response.available)
      if (!response.available) {
        setValidationError('❌ Alias already taken. Try another name.')
      }
    } catch (err) {
      setAliasAvailable(false)
      setValidationError('Error checking alias availability')
    } finally {
      setCheckingAlias(false)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setValidationError('')

    // Validate URL
    if (!formData.long_url) {
      setError('Please enter a URL')
      setLoading(false)
      return
    }

    // Validate custom alias if selected
    if (linkType === 'custom') {
      if (!formData.custom_alias) {
        setError('Please enter a custom alias')
        setLoading(false)
        return
      }
      const aliasError = validateAlias(formData.custom_alias)
      if (aliasError) {
        setError(aliasError)
        setLoading(false)
        return
      }
      if (aliasAvailable === false) {
        setError('Please check alias availability first')
        setLoading(false)
        return
      }
    }

    try {
      const token = getAccessToken()
      if (!token) {
        setError('Not authenticated')
        setLoading(false)
        return
      }

      const response = await urlService.createURL({
        long_url: formData.long_url,
        custom_alias: linkType === 'custom' ? formData.custom_alias : undefined,
        password: formData.password || undefined,
        expiry_date: formData.expiry_date ? new Date(formData.expiry_date).toISOString() : undefined,
        generate_qr: formData.generate_qr,
      })

      setResult(response)
      setFormData({
        long_url: '',
        custom_alias: '',
        password: '',
        expiry_date: '',
        generate_qr: false,
      })
      setLinkType('auto')
      setAliasAvailable(null)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create link')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-4xl font-black text-gray-900 mb-2">Create Smart Link</h1>
        <p className="text-lg text-gray-600">Shorten URLs with custom aliases, tracking, and advanced features</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form */}
        <motion.div className="bg-white rounded-2xl p-8 border border-gray-200">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Long URL */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">Long URL *</label>
              <div className="flex items-center bg-gray-50 rounded-xl px-4 py-3.5 border-2 border-gray-200 focus-within:border-orange-600 focus-within:ring-2 focus-within:ring-orange-100 transition">
                <LinkIcon size={20} className="text-gray-400 mr-3" />
                <input
                  type="url"
                  name="long_url"
                  value={formData.long_url}
                  onChange={handleChange}
                  placeholder="https://example.com/very/long/url"
                  required
                  className="bg-transparent outline-none flex-1 text-gray-900 placeholder-gray-500 text-base"
                />
              </div>
            </div>

            {/* Link Type Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">Link Type</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="radio"
                    name="link_type"
                    value="auto"
                    checked={linkType === 'auto'}
                    onChange={() => {
                      setLinkType('auto')
                      setValidationError('')
                      setAliasAvailable(null)
                    }}
                    className="w-4 h-4 accent-orange-600"
                  />
                  <span className="text-sm text-gray-700 group-hover:text-orange-600 transition">Auto Generate</span>
                  <span className="text-xs text-gray-500 group-hover:text-gray-600">(Random)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="radio"
                    name="link_type"
                    value="custom"
                    checked={linkType === 'custom'}
                    onChange={() => {
                      setLinkType('custom')
                      setValidationError('')
                    }}
                    className="w-4 h-4 accent-orange-600"
                  />
                  <span className="text-sm text-gray-700 group-hover:text-orange-600 transition">Custom Alias</span>
                  <span className="text-xs text-gray-500 group-hover:text-gray-600">(Memorable)</span>
                </label>
              </div>
            </div>

            {/* Custom Alias */}
            {linkType === 'custom' && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Custom Alias *
                  <span className="text-xs text-gray-500 font-normal ml-2">(3+ chars, letters/numbers/hyphens)</span>
                </label>
                <div className="flex gap-2">
                  <div className="flex-1 flex items-center bg-gray-50 rounded-xl px-4 py-3.5 border-2 border-gray-200 focus-within:border-orange-600 focus-within:ring-2 focus-within:ring-orange-100 transition">
                    <span className="text-gray-500 mr-2 text-sm font-medium">{SHORT_URL_BASE}/</span>
                    <input
                      type="text"
                      name="custom_alias"
                      value={formData.custom_alias}
                      onChange={handleChange}
                      placeholder="my-awesome-link"
                      className="bg-transparent outline-none flex-1 text-gray-900 placeholder-gray-500 text-base"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={checkAlias}
                    disabled={checkingAlias || !formData.custom_alias}
                    className="px-6 py-3.5 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-semibold transition flex items-center gap-2 shadow-md shadow-orange-600/20"
                  >
                    {checkingAlias && <Loader size={16} className="animate-spin" />}
                    {checkingAlias ? 'Checking...' : 'Check'}
                  </button>
                </div>

                {/* Alias Status */}
                {aliasAvailable !== null && (
                  <div className={`mt-3 flex items-center gap-2 text-sm font-medium ${aliasAvailable ? 'text-green-600' : 'text-red-600'}`}>
                    {aliasAvailable ? (
                      <>
                        <Check size={16} />
                        <span>✓ Alias available!</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle size={16} />
                        <span>✗ Alias taken</span>
                      </>
                    )}
                  </div>
                )}

                {validationError && !aliasAvailable && (
                  <div className="mt-2 text-red-600 text-sm font-medium">{validationError}</div>
                )}
              </motion.div>
            )}

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">Password Protection (Optional)</label>
              <div className="flex items-center bg-gray-50 rounded-xl px-4 py-3.5 border-2 border-gray-200 focus-within:border-orange-600 focus-within:ring-2 focus-within:ring-orange-100 transition">
                <Lock size={20} className="text-gray-400 mr-3" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter password (leave blank for public link)"
                  className="bg-transparent outline-none flex-1 text-gray-900 placeholder-gray-500 text-base"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">Users will need to enter this password to access the link</p>
            </div>

            {/* Expiry Date */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">Expiration Date (Optional)</label>
              <div className="flex items-center bg-gray-50 rounded-xl px-4 py-3.5 border-2 border-gray-200 focus-within:border-orange-600 focus-within:ring-2 focus-within:ring-orange-100 transition">
                <Calendar size={20} className="text-gray-400 mr-3" />
                <input
                  type="datetime-local"
                  name="expiry_date"
                  value={formData.expiry_date}
                  onChange={handleChange}
                  className="bg-transparent outline-none flex-1 text-gray-900 text-base"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">Link will stop working after this date</p>
            </div>

            {/* Options */}
            <div className="space-y-3 pt-4 border-t border-gray-200">
              <label className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-3 rounded-lg transition">
                <input
                  type="checkbox"
                  name="generate_qr"
                  checked={formData.generate_qr}
                  onChange={handleChange}
                  className="w-5 h-5 rounded accent-orange-600"
                />
                <div className="flex items-center gap-2">
                  <QrCode size={20} className="text-orange-600" />
                  <div>
                    <div className="text-sm font-medium text-gray-900">Generate QR Code</div>
                    <div className="text-xs text-gray-500">Create QR code for this link</div>
                  </div>
                </div>
              </label>
            </div>

            {/* Error */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border-2 border-red-200 rounded-xl p-4 flex items-center gap-2 text-red-600 text-sm font-medium"
              >
                <AlertCircle size={18} />
                {error}
              </motion.div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || (linkType === 'custom' && aliasAvailable === false)}
              className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:shadow-lg text-white disabled:opacity-50 disabled:cursor-not-allowed py-4 rounded-xl font-semibold transition flex items-center justify-center gap-2 mt-8 shadow-md shadow-orange-600/20"
            >
              {loading && <Loader size={18} className="animate-spin" />}
              {loading ? 'Creating...' : 'Generate Smart Link'}
            </button>
          </form>
        </motion.div>

        {/* Result */}
        {result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-8 border border-gray-200 flex flex-col justify-center"
          >
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring' }}
                className="w-16 h-16 bg-orange-50 rounded-full mx-auto mb-4 flex items-center justify-center"
              >
                <Check size={32} className="text-orange-600" />
              </motion.div>

              <h3 className="text-2xl font-bold text-gray-900 mb-4">Link Created!</h3>

              <div className="bg-gray-50 rounded-xl p-4 mb-4">
                <div className="text-sm text-gray-600 font-medium mb-2">Your Smart Link</div>
                <div className="font-mono text-lg font-bold text-orange-600 break-all">
                  {result.short_url}
                </div>
              </div>

              {result.qr_code_path && (
                <div className="mb-6">
                  <img src={result.qr_code_path} alt="QR Code" className="w-40 h-40 mx-auto border-2 border-gray-200 rounded-xl p-3 bg-white" />
                </div>
              )}

              <div className="space-y-3">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(result.short_url)
                    alert('Link copied to clipboard!')
                  }}
                  className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:shadow-lg text-white py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2 shadow-md shadow-orange-600/20"
                >
                  <LinkIcon size={18} /> Copy Link
                </button>
                <button
                  onClick={() => setResult(null)}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-900 py-3 rounded-xl font-semibold transition"
                >
                  Create Another
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
