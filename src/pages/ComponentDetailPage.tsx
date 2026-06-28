import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import Parse from '../lib/parse'
import { useAuth } from '../contexts/AuthContext'

const CATEGORY_LABELS: Record<string, string> = {
  cpu_intel: 'Intel CPU',
  cpu_amd: 'AMD CPU',
  gpu_nvidia: 'NVIDIA GPU',
  gpu_amd: 'AMD GPU',
  gpu_arc: 'Intel Arc GPU',
  ssd: 'SSD',
  ram: 'RAM',
  storage: 'Storage',
  motherboard: 'Motherboard',
  psu: 'PSU',
  cooling: 'Cooling',
}

interface PriceSnapshot {
  date: string
  newPrice: number
  usedPrice: number
}

interface Component {
  id: string
  name: string
  brand: string
  category: string
  newPrice?: number
  usedPrice?: number
  specs?: Record<string, unknown>
  compatibility?: Record<string, unknown>
  tags?: string[]
}

const DATE_RANGES = [7, 30, 90] as const
type Days = typeof DATE_RANGES[number]

export const ComponentDetailPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { currentUser } = useAuth()
  const [component, setComponent] = useState<Component | null>(null)
  const [priceHistory, setPriceHistory] = useState<PriceSnapshot[]>([])
  const [days, setDays] = useState<Days>(90)
  const [loading, setLoading] = useState(true)
  const [historyLoading, setHistoryLoading] = useState(false)
  const [error, setError] = useState('')
  const [watchlisted, setWatchlisted] = useState(false)
  const [watchlistLoading, setWatchlistLoading] = useState(false)

  useEffect(() => {
    const fetchDetails = async () => {
      if (!id) return

      try {
        // Fetch component details + watchlist status in parallel
        const [comps, watchlist] = await Promise.all([
          Parse.Cloud.run('getComponents'),
          currentUser ? Parse.Cloud.run('getWatchlist').catch(() => []) : Promise.resolve([]),
        ])
        const comp = comps.find((c: Record<string, unknown>) => c.objectId === id)
        if (!comp) {
          setError('Component not found')
          return
        }

        const alreadyWatched = watchlist.some((w: Record<string, unknown>) => w.objectId === id)
        setWatchlisted(alreadyWatched)

        // Fetch price history
        const history = await Parse.Cloud.run('getPriceHistory', { componentId: id, days })

        setComponent({
          id: comp.objectId as string,
          name: comp.name as string,
          brand: comp.brand as string,
          category: comp.category as string,
          newPrice: comp.newPrice as number | undefined,
          usedPrice: comp.usedPrice as number | undefined,
          specs: comp.specs as Record<string, unknown> | undefined,
          compatibility: comp.compatibility as Record<string, unknown> | undefined,
          tags: comp.tags as string[] | undefined,
        })
        setPriceHistory(history)
      } catch (e) {
        setError('Failed to load component details.')
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchDetails()
  }, [id, currentUser])

  useEffect(() => {
    if (!id || loading) return
    const refetchHistory = async () => {
      setHistoryLoading(true)
      try {
        const history = await Parse.Cloud.run('getPriceHistory', { componentId: id, days })
        setPriceHistory(history)
      } catch (e) {
        console.error(e)
      } finally {
        setHistoryLoading(false)
      }
    }
    refetchHistory()
  }, [id, days])

  const chartData = priceHistory.map(p => ({
    date: new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    new: p.newPrice,
    used: p.usedPrice,
  }))

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <div className="h-4 bg-brand-primary/40 rounded w-20 animate-pulse mb-4" />
        </div>
        <div className="mb-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="h-8 bg-brand-primary/40 rounded w-48 mb-2 animate-pulse" />
              <div className="h-4 bg-brand-primary/30 rounded w-32 animate-pulse" />
            </div>
            <div className="h-10 bg-brand-primary/40 rounded w-24 animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-brand-primary border border-brand-primary/40 rounded-xl p-6">
            <div className="h-4 bg-brand-primary/40 rounded w-20 mb-2 animate-pulse" />
            <div className="h-8 bg-brand-primary/50 rounded w-24 animate-pulse" />
          </div>
          <div className="bg-brand-primary border border-brand-primary/40 rounded-xl p-6">
            <div className="h-4 bg-brand-primary/40 rounded w-20 mb-2 animate-pulse" />
            <div className="h-8 bg-brand-primary/50 rounded w-24 animate-pulse" />
          </div>
        </div>
        <div className="bg-brand-primary border border-brand-primary/40 rounded-xl p-6">
          <div className="h-6 bg-brand-primary/40 rounded w-32 mb-4 animate-pulse" />
          <div className="h-[300px] bg-brand-primary/30 rounded animate-pulse" />
        </div>
      </div>
    )
  }

  if (error || !component) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <button
          onClick={() => navigate(-1)}
          className="text-brand-accent hover:text-brand-accent/80 text-sm mb-4"
        >
          ← Back
        </button>
        <div className="bg-red-900/30 border border-red-700/50 text-red-300 rounded-xl px-6 py-4">
          {error || 'Component not found'}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="text-brand-accent hover:text-brand-accent/80 text-sm mb-6"
      >
        ← Back
      </button>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-block text-xs font-medium bg-brand-darkest text-brand-accent px-2 py-0.5 rounded mb-2">
              {CATEGORY_LABELS[component.category] ?? component.category}
            </span>
            <h1 className="text-3xl font-bold text-brand-light mb-1">{component.name}</h1>
            <p className="text-brand-light/50">{component.brand}</p>
          </div>
          {currentUser && (
            <button
              onClick={async () => {
                if (!id) return
                setWatchlistLoading(true)
                try {
                  if (watchlisted) {
                    await Parse.Cloud.run('removeFromWatchlist', { componentId: id })
                    setWatchlisted(false)
                  } else {
                    await Parse.Cloud.run('addToWatchlist', { componentId: id })
                    setWatchlisted(true)
                  }
                } catch (e) { console.error(e) }
                finally { setWatchlistLoading(false) }
              }}
              disabled={watchlistLoading}
              className={`mt-1 flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                watchlisted
                  ? 'bg-brand-accent text-brand-darkest'
                  : 'bg-brand-primary border border-brand-primary/50 text-brand-light/70 hover:text-brand-light hover:border-brand-accent/50'
              }`}
            >
              <svg className="w-4 h-4" fill={watchlisted ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
              {watchlistLoading ? '…' : watchlisted ? 'Watching' : 'Watch'}
            </button>
          )}
        </div>
      </div>

      {/* Prices */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-brand-primary border border-brand-primary/40 rounded-xl p-6">
          <p className="text-brand-light/50 text-sm mb-1">New Price</p>
          <p className="text-2xl font-bold text-brand-light">
            ${(component.newPrice ?? 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-brand-primary border border-brand-primary/40 rounded-xl p-6">
          <p className="text-brand-light/50 text-sm mb-1">Used Price</p>
          <p className="text-2xl font-bold text-brand-light">
            {component.usedPrice != null ? `$${component.usedPrice.toLocaleString()}` : 'N/A'}
          </p>
        </div>
      </div>

      {/* Price History Chart */}
      {chartData.length > 0 && (
        <div className="bg-brand-primary border border-brand-primary/40 rounded-xl p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-brand-light">Price History</h2>
            <div className="flex gap-1">
              {DATE_RANGES.map(d => (
                <button
                  key={d}
                  onClick={() => setDays(d)}
                  className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                    days === d
                      ? 'bg-brand-accent text-brand-darkest'
                      : 'bg-brand-darkest text-brand-light/60 hover:text-brand-light'
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>
          {historyLoading && (
            <div className="flex items-center justify-center h-[300px] text-brand-light/40 text-sm">
              Loading…
            </div>
          )}
          {!historyLoading && (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2C3E50" />
                <XAxis dataKey="date" stroke="#F5F1EA" fontSize={11} interval={Math.floor(chartData.length / 6)} />
                <YAxis stroke="#F5F1EA" fontSize={12} tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  contentStyle={{ background: '#1A2229', border: '1px solid #2C3E50', borderRadius: 6 }}
                  labelFormatter={(label) => label}
                  formatter={(value, name) => [`$${Number(value).toLocaleString()}`, name === 'new' ? 'New' : 'Used']}
                />
                <Line type="monotone" dataKey="new" stroke="#D08B6A" strokeWidth={2} dot={false} name="new" />
                <Line type="monotone" dataKey="used" stroke="#4ade80" strokeWidth={2} dot={false} name="used" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      {/* Specs */}
      {component.specs && Object.keys(component.specs).length > 0 && (
        <div className="bg-brand-primary border border-brand-primary/40 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-semibold text-brand-light mb-4">Specifications</h2>
          <dl className="grid grid-cols-2 gap-4">
            {Object.entries(component.specs).map(([key, value]) => (
              <div key={key}>
                <dt className="text-brand-light/50 text-sm">{key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</dt>
                <dd className="text-brand-light font-medium">{String(value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* Compatibility */}
      {component.compatibility && Object.keys(component.compatibility).length > 0 && (
        <div className="bg-brand-primary border border-brand-primary/40 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-semibold text-brand-light mb-4">Compatibility</h2>
          <dl className="grid grid-cols-2 gap-4">
            {Object.entries(component.compatibility).map(([key, value]) => (
              <div key={key}>
                <dt className="text-brand-light/50 text-sm">{key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</dt>
                <dd className="text-brand-light font-medium">{String(value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* Tags */}
      {component.tags && component.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {component.tags.map(tag => (
            <span
              key={tag}
              className="text-xs bg-brand-darkest text-brand-light/70 px-2 py-1 rounded"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
