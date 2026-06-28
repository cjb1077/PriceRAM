import { Link } from 'react-router-dom'

interface Component {
  id: string
  slug: string
  name: string
  brand: string
  newPrice: number
  priceHistory: number[]
}

interface TopMover extends Component {
  delta7d: number
}

interface TopMoversProps {
  components: Component[]
}

export const TopMovers = ({ components }: TopMoversProps) => {
  const movers: TopMover[] = components
    .filter(c => c.priceHistory.length >= 8)
    .map(c => {
      const history = c.priceHistory
      const price7dAgo = history[history.length - 8]
      const priceNow = history[history.length - 1]
      const delta7d = ((priceNow - price7dAgo) / price7dAgo) * 100
      return { ...c, delta7d }
    })
    .sort((a, b) => Math.abs(b.delta7d) - Math.abs(a.delta7d))
    .slice(0, 3)

  if (movers.length === 0) return null

  return (
    <div className="mb-8">
      <h2 className="text-sm font-semibold text-brand-light/50 uppercase tracking-wider mb-3">
        Top Movers — 7 Day
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {movers.map(c => {
          const isDown = c.delta7d < 0
          return (
            <Link
              key={c.id}
              to={`/component/${c.id}?slug=${c.slug}`}
              className="flex items-center justify-between bg-brand-primary border border-brand-primary/40 hover:border-brand-accent/40 rounded-xl px-4 py-3 transition-all"
            >
              <div className="min-w-0">
                <p className="text-brand-light font-medium text-sm truncate">{c.name}</p>
                <p className="text-brand-light/40 text-xs">{c.brand}</p>
              </div>
              <div className="ml-4 text-right shrink-0">
                <p className="text-brand-light font-semibold">${c.newPrice.toLocaleString()}</p>
                <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${
                  isDown ? 'bg-green-900/40 text-green-400' : 'bg-red-900/40 text-red-400'
                }`}>
                  {isDown ? '▼' : '▲'} {Math.abs(c.delta7d).toFixed(1)}%
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
