'use client'

const FILTERS = [
  { id: 'breakfast', label: '☀ Breakfast' },
  { id: 'lunch',     label: '🌤 Lunch' },
  { id: 'dinner',    label: '🌙 Dinner' },
  { id: 'cafe',      label: '☕ Cafe' },
  { id: 'romantic',  label: '💫 Romantic' },
  { id: 'friends',   label: '👯 Friends' },
  { id: 'comeback',  label: '♥ Come Back' },
]

type Props = {
  cities: string[]
  filterCity: string
  filterTags: string[]
  onCityChange: (city: string) => void
  onTagToggle: (tag: string) => void
  count: number
}

export default function TopBar({ cities, filterCity, filterTags, onCityChange, onTagToggle, count }: Props) {
  return (
    <div className="absolute top-0 left-0 right-0 z-10 pt-safe">
      {/* Branding */}
      <div className="flex justify-center pt-3 pb-1">
        <span className="font-display text-xl text-terracotta tracking-wide bg-white/90 rounded-full px-5 py-1.5 shadow-md">
          Snackbar
        </span>
      </div>

      {/* City pill */}
      <div className="flex justify-center pt-1 pb-2">
        <div className="relative">
          <select
            value={filterCity}
            onChange={e => onCityChange(e.target.value)}
            className="appearance-none bg-white rounded-full pl-7 pr-8 py-2 text-xs font-bold text-brown-900 uppercase tracking-widest shadow-md border-0 focus:outline-none cursor-pointer"
            style={{ fontFamily: 'system-ui' }}
          >
            <option value="">All Cities</option>
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {/* red dot + arrow */}
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-terracotta pointer-events-none" />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <svg width="8" height="5" viewBox="0 0 8 5" fill="none">
              <path d="M1 1l3 3 3-3" stroke="#7a5c44" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="absolute left-0 right-0 top-0 bottom-0 rounded-full pointer-events-none"
            style={{ paddingLeft: '20px' }} />
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 px-3 pb-2 overflow-x-auto no-scrollbar">
        {FILTERS.map(f => (
          <button
            key={f.id}
            onClick={() => onTagToggle(f.id)}
            className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold shadow-sm transition-all ${
              filterTags.includes(f.id)
                ? 'bg-terracotta text-white shadow-terracotta/30'
                : 'bg-white text-brown-600'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Count badge — only when filters active */}
      {(filterTags.length > 0 || filterCity) && (
        <div className="flex justify-center pb-1">
          <div className="bg-white/90 rounded-full px-3 py-1 text-xs text-brown-600 shadow-sm">
            {count} {count === 1 ? 'place' : 'places'}
            {filterCity ? ` in ${filterCity}` : ''}
          </div>
        </div>
      )}
    </div>
  )
}
