import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export const AuthPage = () => {
  const [tab, setTab] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string })?.from ?? '/'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (tab === 'login') {
        await login(email, password)
      } else {
        await register(email, username, password)
      }
      navigate(from, { replace: true })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-brand-darkest flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-brand-primary border border-brand-primary/50 rounded-xl p-8">
        <h1 className="text-2xl font-bold text-brand-light mb-6 text-center">
          PriceRAM
        </h1>

        {/* Tabs */}
        <div className="flex mb-6 border border-brand-darkest rounded-lg overflow-hidden">
          <button
            onClick={() => { setTab('login'); setError('') }}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${
              tab === 'login'
                ? 'bg-brand-accent text-brand-darkest'
                : 'bg-brand-darkest text-brand-light/50 hover:text-brand-light'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => { setTab('register'); setError('') }}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${
              tab === 'register'
                ? 'bg-brand-accent text-brand-darkest'
                : 'bg-brand-darkest text-brand-light/50 hover:text-brand-light'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm text-brand-light/60 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full bg-brand-darkest border border-brand-primary rounded-lg px-3 py-2 text-brand-light text-sm focus:outline-none focus:border-brand-accent"
              placeholder="you@example.com"
            />
          </div>

          {tab === 'register' && (
            <div>
              <label className="block text-sm text-brand-light/60 mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
                className="w-full bg-brand-darkest border border-brand-primary rounded-lg px-3 py-2 text-brand-light text-sm focus:outline-none focus:border-brand-accent"
                placeholder="your_username"
              />
            </div>
          )}

          <div>
            <label className="block text-sm text-brand-light/60 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className="w-full bg-brand-darkest border border-brand-primary rounded-lg px-3 py-2 text-brand-light text-sm focus:outline-none focus:border-brand-accent"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="bg-red-900/30 border border-red-700/50 text-red-300 text-sm rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-accent hover:bg-brand-accent/80 disabled:opacity-50 disabled:cursor-not-allowed text-brand-darkest font-medium py-2 rounded-lg transition-colors"
          >
            {loading ? 'Please wait...' : tab === 'login' ? 'Login' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  )
}
