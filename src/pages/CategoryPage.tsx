import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import Parse from '../lib/parse'
import { CategoryFilter } from '../components/CategoryFilter'
import { Sparkline } from '../components/Sparkline'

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

type SortKey = 'name' | 'newPrice' | 'usedPrice' | 'delta7d'
type SortDir = 'asc' | 'desc'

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

interface ComponentWithDelta extends Component {
  delta7d: number | null
}

function compute7d(history: number[]): number | null {
  if (history.length < 8) return null
  const old = history[history.length - 8]
  const now = history[history.length - 1]
  return old === 0 ? null : ((now - old) / old) * 100
}

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <span className="ml-1 text-brand-light/20">↕</span>
  return <span className="ml-1 text-brand-accent">{dir === 'asc' ? '↑' : '↓'}</span>
}

export const CategoryPage = () => {
  const { slug } = useParams<{ slug: string }>()
  const [components, setComponents] = useState<ComponentWithDelta[]>([])
  const [filtered, setFiltered] = useState<ComponentWithDelta[]>([])
  const [category, setCategory] = useState(slug || 'all')
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    const fetchComponents = async () => {
      try {
        const result = await Parse.Cloud.run('getComponents', category !== 'all' ? { category } : {})
        const mapped: ComponentWithDelta[] = result.map((c: Record<string, unknown>) => {
          const history = (c.priceHistory as number[]) ?? []
          return {
            id: c.objectId as string,
            slug: c.slug as string,
            name: c.name as string,
            brand: c.brand as string,
            category: c.category as string,
            newPrice: c.newPrice as number,
            usedPrice: c.usedPrice as number | undefined,
            priceHistory: history,
            delta7d: compute7d(history),
          }
        })
        setComponents(mapped)
      } catch (e) {
        setError('Failed to load components.')
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchComponents()
  }, [category])

  useEffect(() => {
    let list = [...components]
    if (search.trim()) list = list.filter(c =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.brand.toLowerCase().includes(search.toLowerCase())
    )
    list.sort((a, b) => {
      let av: number | string, bv: number | string
      if (sortKey === 'name') { av = a.name; bv = b.name }
      else if (sortKey === 'newPrice') { av = a.newPrice ?? 0; bv = b.newPrice ?? 0 }
      else if (sortKey === 'usedPrice') { av = a.usedPrice ?? 0; bv = b.usedPrice ?? 0 }
      else { av = a.delta7d ?? -Infinity; bv = b.delta7d ?? -Infinity }
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    setFiltered(list)
  }, [components, search, sortKey, sortDir])

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const categoryName = CATEGORY_LABELS[category] || 'All Components'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-brand-light mb-1">{categoryName}</h1>
        <p className="text-brand-light/50 text-sm">{filtered.length} component{filtered.length !== 1 ? 's' : ''}</p>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col gap-4 mb-6">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search components..."
          className="w-full sm:max-w-sm bg-brand-primary border border-brand-primary/50 rounded-lg px-4 py-2 text-brand-light text-sm placeholder-brand-light/30 focus:outline-none focus:border-brand-accent"
        />
        <CategoryFilter selected={category} onChange={setCategory} />
      </div>

      {loading && (
        <div className="overflow-x-auto rounded-xl border border-brand-primary/40">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-brand-primary border-b border-brand-primary/40">
                <th className="text-left px-4 py-3 text-brand-light/50 font-medium">
                  <div className="h-4 bg-brand-primary/40 rounded w-16 animate-pulse" />
                </th>
                <th className="text-right px-4 py-3 text-brand-light/50 font-medium">
                  <div className="h-4 bg-brand-primary/40 rounded w-12 animate-pulse ml-auto" />
                </th>
                <th className="text-right px-4 py-3 text-brand-light/50 font-medium hidden sm:table-cell">
                  <div className="h-4 bg-brand-primary/40 rounded w-12 animate-pulse ml-auto" />
                </th>
                <th className="text-right px-4 py-3 text-brand-light/50 font-medium">
                  <div className="h-4 bg-brand-primary/40 rounded w-12 animate-pulse ml-auto" />
                </th>
                <th className="px-4 py-3 text-brand-light/50 font-medium text-right hidden md:table-cell">
                  <div className="h-4 bg-brand-primary/40 rounded w-16 animate-pulse ml-auto" />
                </th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className={`border-b border-brand-primary/20 ${i % 2 === 0 ? 'bg-brand-darkest/20' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="h-4 bg-brand-primary/40 rounded w-3/4 mb-1 animate-pulse" />
                    <div className="h-3 bg-brand-primary/30 rounded w-1/2 animate-pulse" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="h-4 bg-brand-primary/40 rounded w-16 animate-pulse ml-auto" />
                  </td>
                  <td className="px-4 py-3 text-right hidden sm:table-cell">
                    <div className="h-4 bg-brand-primary/30 rounded w-14 animate-pulse ml-auto" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="h-5 bg-brand-primary/40 rounded w-12 animate-pulse ml-auto" />
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <div className="h-8 bg-brand-primary/30 rounded w-28 animate-pulse ml-auto" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-900/30 border border-red-700/50 text-red-300 rounded-xl px-6 py-4">{error}</div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <p className="text-brand-light/40 text-sm">No components match your search.</p>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-brand-primary/40">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-brand-primary border-b border-brand-primary/40">
                <th className="text-left px-4 py-3 text-brand-light/50 font-medium">
                  <button onClick={() => handleSort('name')} className="flex items-center hover:text-brand-light">
                    Name <SortIcon active={sortKey === 'name'} dir={sortDir} />
                  </button>
                </th>
                <th className="text-right px-4 py-3 text-brand-light/50 font-medium">
                  <button onClick={() => handleSort('newPrice')} className="flex items-center justify-end w-full hover:text-brand-light">
                    New <SortIcon active={sortKey === 'newPrice'} dir={sortDir} />
                  </button>
                </th>
                <th className="text-right px-4 py-3 text-brand-light/50 font-medium hidden sm:table-cell">
                  <button onClick={() => handleSort('usedPrice')} className="flex items-center justify-end w-full hover:text-brand-light">
                    Used <SortIcon active={sortKey === 'usedPrice'} dir={sortDir} />
                  </button>
                </th>
                <th className="text-right px-4 py-3 text-brand-light/50 font-medium">
                  <button onClick={() => handleSort('delta7d')} className="flex items-center justify-end w-full hover:text-brand-light">
                    7d % <SortIcon active={sortKey === 'delta7d'} dir={sortDir} />
                  </button>
                </th>
                <th className="px-4 py-3 text-brand-light/50 font-medium text-right hidden md:table-cell">
                  30d Trend
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => {
                const isDown = c.delta7d !== null && c.delta7d < 0
                const isUp = c.delta7d !== null && c.delta7d > 0
                const last30 = c.priceHistory.slice(-30)
                return (
                  <tr
                    key={c.id}
                    className={`border-b border-brand-primary/20 hover:bg-brand-primary/50 transition-colors ${i % 2 === 0 ? 'bg-brand-darkest/20' : ''}`}
                  >
                    <td className="px-4 py-3">
                      <Link to={`/component/${c.id}?slug=${c.slug}`} className="hover:text-brand-accent transition-colors">
                        <p className="text-brand-light font-medium">{c.name}</p>
                        <p className="text-brand-light/40 text-xs">{c.brand}</p>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-right text-brand-light font-semibold">
                      ${(c.newPrice ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right text-brand-light/60 hidden sm:table-cell">
                      {c.usedPrice != null ? `$${c.usedPrice.toLocaleString()}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {c.delta7d !== null ? (
                        <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${
                          isDown ? 'bg-green-900/40 text-green-400' :
                          isUp ? 'bg-red-900/40 text-red-400' :
                          'bg-brand-primary text-brand-light/50'
                        }`}>
                          {isDown ? '▼' : isUp ? '▲' : '—'} {Math.abs(c.delta7d).toFixed(1)}%
                        </span>
                      ) : <span className="text-brand-light/30">—</span>}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell w-32">
                      {last30.length > 1 && (
                        <Sparkline
                          data={last30}
                          color={isDown ? '#4ade80' : isUp ? '#f87171' : '#D08B6A'}
                          height={32}
                        />
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
