import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import Parse from '../lib/parse'
import { Sparkline } from '../components/Sparkline'

interface WatchlistItem {
  id: string
  slug: string
  name: string
  brand: string
  category: string
  newPrice: number
  usedPrice?: number
  priceHistory: number[]
  alertThreshold: number | null
}

function ThresholdInput({ item, onSave }: { item: WatchlistItem; onSave: (id: string, val: string) => void }) {
  const [value, setValue] = useState(item.alertThreshold != null ? String(item.alertThreshold) : '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const save = async () => {
    setSaving(true)
    await onSave(item.id, value)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-brand-primary/30">
      <span className="text-xs text-brand-light/40 shrink-0">Alert below $</span>
      <input
        ref={inputRef}
        type="number"
        min="0"
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && save()}
        onBlur={save}
        placeholder="—"
        className="w-20 bg-brand-darkest border border-brand-primary/40 rounded px-2 py-0.5 text-xs text-brand-light focus:outline-none focus:border-brand-accent"
      />
      {saving && <span className="text-xs text-brand-light/30">saving…</span>}
      {saved && <span className="text-xs text-green-400">✓</span>}
    </div>
  )
}

export const WatchlistPage = () => {
  const [items, setItems] = useState<WatchlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchWatchlist = async () => {
    try {
      const result = await Parse.Cloud.run('getWatchlist')
      const mapped = result.map((c: Record<string, unknown>) => ({
        id: c.objectId as string,
        slug: c.slug as string,
        name: c.name as string,
        brand: c.brand as string,
        category: c.category as string,
        newPrice: c.newPrice as number,
        usedPrice: c.usedPrice as number | undefined,
        priceHistory: (c.priceHistory as number[]) ?? [],
        alertThreshold: c.alertThreshold as number | null,
      }))
      setItems(mapped)
    } catch (e) {
      setError('Failed to load watchlist.')
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchWatchlist() }, [])

  const handleRemove = async (componentId: string) => {
    try {
      await Parse.Cloud.run('removeFromWatchlist', { componentId })
      setItems(prev => prev.filter(i => i.id !== componentId))
    } catch (e) {
      console.error('Failed to remove from watchlist', e)
    }
  }

  const handleSaveThreshold = async (componentId: string, threshold: string) => {
    try {
      await Parse.Cloud.run('setAlertThreshold', { componentId, threshold })
    } catch (e) {
      console.error('Failed to save threshold', e)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-brand-light mb-1">My Watchlist</h1>
        <p className="text-brand-light/50 text-sm">
          {items.length} component{items.length !== 1 ? 's' : ''} tracked
        </p>
      </div>

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="relative bg-brand-primary border border-brand-primary/40 rounded-xl p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="h-3 bg-brand-primary/40 rounded w-16 mb-2 animate-pulse" />
                  <div className="h-4 bg-brand-primary/60 rounded w-3/4 mb-1 animate-pulse" />
                  <div className="h-3 bg-brand-primary/30 rounded w-1/2 animate-pulse" />
                </div>
              </div>
              <div className="h-10 bg-brand-primary/30 rounded mb-3 animate-pulse" />
              <div className="flex items-end justify-between mb-3">
                <div>
                  <div className="h-5 bg-brand-primary/50 rounded w-20 mb-1 animate-pulse" />
                  <div className="h-3 bg-brand-primary/30 rounded w-16 animate-pulse" />
                </div>
                <div className="h-6 bg-brand-primary/40 rounded w-12 animate-pulse" />
              </div>
              <div className="flex items-center gap-2 pt-3 border-t border-brand-primary/30">
                <div className="h-3 bg-brand-primary/30 rounded w-16 animate-pulse" />
                <div className="h-5 bg-brand-primary/40 rounded w-12 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-900/30 border border-red-700/50 text-red-300 rounded-xl px-6 py-4">{error}</div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="text-center py-16">
          <p className="text-brand-light/40 text-sm mb-4">Your watchlist is empty.</p>
          <Link to="/" className="inline-block bg-brand-accent hover:bg-brand-accent/80 text-brand-darkest font-medium px-4 py-2 rounded-lg transition-colors">
            Browse Components
          </Link>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map(c => {
            const last30 = c.priceHistory.slice(-30)
            const delta = c.priceHistory.length >= 8
              ? ((c.priceHistory[c.priceHistory.length - 1] - c.priceHistory[c.priceHistory.length - 8]) / c.priceHistory[c.priceHistory.length - 8]) * 100
              : null
            const isDown = delta !== null && delta < 0
            return (
              <div key={c.id} className="relative group bg-brand-primary border border-brand-primary/40 hover:border-brand-accent/30 rounded-xl p-4 transition-all">
                {/* Remove button */}
                <button
                  onClick={() => handleRemove(c.id)}
                  className="absolute top-2 right-2 bg-red-900/70 hover:bg-red-900 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Remove from watchlist"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <Link to={`/component/${c.id}?slug=${c.slug}`}>
                  <p className="text-xs text-brand-accent font-medium mb-1">{c.brand}</p>
                  <p className="text-brand-light font-semibold text-sm leading-tight mb-3 pr-6">{c.name}</p>
                  {last30.length > 1 && (
                    <Sparkline data={last30} color={isDown ? '#4ade80' : '#f87171'} height={40} />
                  )}
                  <div className="flex items-end justify-between mt-3">
                    <div>
                      <p className="text-brand-light font-bold">${(c.newPrice ?? 0).toLocaleString()}</p>
                      {c.usedPrice != null && (
                        <p className="text-brand-light/40 text-xs">Used ~${c.usedPrice.toLocaleString()}</p>
                      )}
                    </div>
                    {delta !== null && (
                      <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${
                        isDown ? 'bg-green-900/40 text-green-400' : 'bg-red-900/40 text-red-400'
                      }`}>
                        {isDown ? '▼' : '▲'} {Math.abs(delta).toFixed(1)}%
                      </span>
                    )}
                  </div>
                </Link>

                <ThresholdInput item={c} onSave={handleSaveThreshold} />
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
