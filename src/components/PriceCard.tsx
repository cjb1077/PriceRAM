import { Link } from 'react-router-dom'
import { Sparkline } from './Sparkline'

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

interface PriceCardProps {
  id: string
  slug: string
  name: string
  brand: string
  category: string
  newPrice: number
  usedPrice?: number
  priceHistory?: number[]
}

export const PriceCard = ({
  id,
  slug,
  name,
  brand,
  category,
  newPrice,
  usedPrice,
  priceHistory = [],
}: PriceCardProps) => {
  const change = priceHistory.length >= 2
    ? ((priceHistory[priceHistory.length - 1] - priceHistory[0]) / priceHistory[0]) * 100
    : null

  const isDown = change !== null && change < 0
  const isUp = change !== null && change > 0

  return (
    <Link
      to={`/component/${id}?slug=${slug}`}
      className="block bg-brand-primary border border-brand-primary/40 hover:border-brand-accent/50 rounded-xl p-4 transition-all hover:shadow-lg hover:-translate-y-0.5"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <span className="inline-block text-xs font-medium bg-brand-darkest text-brand-accent px-2 py-0.5 rounded mb-1.5">
            {CATEGORY_LABELS[category] ?? category}
          </span>
          <h3 className="text-brand-light font-semibold text-sm leading-tight truncate">{name}</h3>
          <p className="text-brand-light/50 text-xs mt-0.5">{brand}</p>
        </div>
      </div>

      {/* Sparkline */}
      {priceHistory.length > 1 && (
        <div className="mb-3 -mx-1">
          <Sparkline
            data={priceHistory}
            color={isDown ? '#4ade80' : isUp ? '#f87171' : '#D08B6A'}
            height={44}
          />
        </div>
      )}

      {/* Prices */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-brand-light text-lg font-bold">${(newPrice ?? 0).toLocaleString()}</p>
          {usedPrice != null && (
            <p className="text-brand-light/40 text-xs">Used ~${usedPrice.toLocaleString()}</p>
          )}
        </div>
        {change !== null && (
          <span className={`text-xs font-medium px-2 py-0.5 rounded ${
            isDown ? 'bg-green-900/40 text-green-400' :
            isUp ? 'bg-red-900/40 text-red-400' :
            'bg-brand-darkest text-brand-light/50'
          }`}>
            {isDown ? '▼' : isUp ? '▲' : '—'} {Math.abs(change).toFixed(1)}%
          </span>
        )}
      </div>
    </Link>
  )
}
