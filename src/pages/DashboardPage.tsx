import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import Parse from '../lib/parse'
import { PriceCard } from '../components/PriceCard'
import { CategoryFilter } from '../components/CategoryFilter'
import { TopMovers } from '../components/TopMovers'

interface Component {
  id: string
  slug: string
  name: string
  brand: string
  category: string
  newPrice: number
  usedPrice?: number
  priceHistory: number[]
}

export const DashboardPage = () => {
  const [searchParams] = useSearchParams()
  const [components, setComponents] = useState<Component[]>([])
  const [filtered, setFiltered] = useState<Component[]>([])
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState(searchParams.get('search') ?? '')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchComponents = async () => {
      try {
        const result = await Parse.Cloud.run('getComponents')
        // Parse toJSON() returns objectId, not id
        const mapped = result.map((c: Record<string, unknown>) => ({
          id: c.objectId as string,
          slug: c.slug as string,
          name: c.name as string,
          brand: c.brand as string,
          category: c.category as string,
          newPrice: c.newPrice as number,
          usedPrice: c.usedPrice as number | undefined,
          priceHistory: (c.priceHistory as number[]) ?? [],
        }))
        setComponents(mapped)
      } catch (e) {
        setError('Failed to load components. Is the database seeded?')
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchComponents()
  }, [])

  // Sync local search state with URL search param (NavBar search uses this)
  useEffect(() => {
    setSearch(searchParams.get('search') ?? '')
  }, [searchParams])

  useEffect(() => {
    let list = components
    if (category !== 'all') list = list.filter(c => c.category === category)
    if (search.trim()) list = list.filter(c =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.brand.toLowerCase().includes(search.toLowerCase())
    )
    setFiltered(list)
  }, [components, category, search])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-brand-light mb-1">Component Prices</h1>
        <p className="text-brand-light/50 text-sm">Track new & used PC hardware prices</p>
      </div>

      {/* Top Movers */}
      {!loading && components.length > 0 && <TopMovers components={components} />}

      {/* Search + Filter */}
      <div className="flex flex-col gap-4 mb-8">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search components..."
          className="w-full sm:max-w-sm bg-brand-primary border border-brand-primary/50 rounded-lg px-4 py-2 text-brand-light text-sm placeholder-brand-light/30 focus:outline-none focus:border-brand-accent"
        />
        <CategoryFilter selected={category} onChange={setCategory} />
      </div>

      {/* States */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-brand-primary border border-brand-primary/40 rounded-xl p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="h-4 bg-brand-primary/60 rounded w-3/4 mb-2 animate-pulse" />
                  <div className="h-3 bg-brand-primary/40 rounded w-1/2 animate-pulse" />
                </div>
                <div className="h-8 bg-brand-primary/40 rounded w-16 animate-pulse" />
              </div>
              <div className="h-16 bg-brand-primary/30 rounded mb-3 animate-pulse" />
              <div className="flex items-end justify-between">
                <div>
                  <div className="h-5 bg-brand-primary/50 rounded w-20 mb-1 animate-pulse" />
                  <div className="h-3 bg-brand-primary/30 rounded w-16 animate-pulse" />
                </div>
                <div className="h-6 bg-brand-primary/40 rounded w-12 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-900/30 border border-red-700/50 text-red-300 rounded-xl px-6 py-4">
          {error}
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <p className="text-brand-light/40 text-sm">No components match your search.</p>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(c => (
            <PriceCard key={c.id} {...c} />
          ))}
        </div>
      )}
    </div>
  )
}
