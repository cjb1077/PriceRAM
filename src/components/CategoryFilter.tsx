const CATEGORIES = [
  { value: 'all', label: 'All' },
  { value: 'cpu_intel', label: 'Intel CPU' },
  { value: 'cpu_amd', label: 'AMD CPU' },
  { value: 'gpu_nvidia', label: 'NVIDIA GPU' },
  { value: 'gpu_amd', label: 'AMD GPU' },
  { value: 'gpu_arc', label: 'Intel Arc GPU' },
  { value: 'ssd', label: 'SSD' },
  { value: 'ram', label: 'RAM' },
  { value: 'storage', label: 'Storage' },
  { value: 'motherboard', label: 'Motherboard' },
  { value: 'psu', label: 'PSU' },
  { value: 'cooling', label: 'Cooling' },
]

interface CategoryFilterProps {
  selected: string
  onChange: (category: string) => void
}

export const CategoryFilter = ({ selected, onChange }: CategoryFilterProps) => {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 sm:flex-wrap -mx-4 px-4 sm:mx-0 sm:px-0" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
      `}</style>
      {CATEGORIES.map(cat => (
        <button
          key={cat.value}
          onClick={() => onChange(cat.value)}
          className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
            selected === cat.value
              ? 'bg-brand-accent text-brand-darkest'
              : 'bg-brand-primary text-brand-light/70 hover:text-brand-light hover:bg-brand-primary/80 border border-brand-primary/50'
          }`}
        >
          {cat.label}
        </button>
      ))}
    </div>
  )
}
