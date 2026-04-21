'use client'
import Image from 'next/image'
import { Place } from '@/lib/supabase'

const TAG_COLORS: Record<string, string> = {
  breakfast: 'bg-sage-pale text-sage',
  lunch: 'bg-sage-pale text-sage',
  dinner: 'bg-sage-pale text-sage',
  cafe: 'bg-amber-50 text-amber-700',
  romantic: 'bg-pink-50 text-pink-700',
  friends: 'bg-blue-50 text-blue-700',
  comeback: 'bg-terracotta-pale text-terracotta',
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  if (days < 30) return `${Math.floor(days / 7)}w ago`
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

type Props = {
  places: Place[]
  filterTags: string[]
  filterCity: string
  onEdit: (place: Place) => void
}

export default function JournalView({ places, filterTags, filterCity, onEdit }: Props) {
  const visible = places.filter(p => {
    if (filterCity && p.city.toLowerCase() !== filterCity.toLowerCase()) return false
    if (filterTags.length === 0) return true
    return filterTags.some(t => p.tags.includes(t))
  })

  if (visible.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-brown-400">
        <div className="text-5xl">🍽</div>
        <div className="font-display text-xl text-brown-600">Nothing here yet</div>
        <div className="text-sm">Tap + to log your first spot</div>
      </div>
    )
  }

  return (
    <div className="overflow-y-auto no-scrollbar h-full pb-4">
      <div className="flex flex-col gap-3 px-3 pt-3">
        {visible.map(place => (
          <button key={place.id} onClick={() => onEdit(place)}
            className="bg-white rounded-2xl p-3 flex gap-3 items-center text-left shadow-sm w-full">
            {/* photo */}
            <div className="w-[68px] h-[68px] rounded-xl overflow-hidden flex-shrink-0 bg-parchment flex items-center justify-center text-2xl">
              {place.photos?.[0]
                ? <Image src={place.photos[0]} alt={place.name} width={68} height={68} className="object-cover w-full h-full" />
                : '🍽'}
            </div>
            {/* body */}
            <div className="flex-1 min-w-0">
              <div className="font-display font-semibold text-brown-900 truncate">{place.name}</div>
              <div className="text-xs text-brown-400 mt-0.5 mb-1.5">
                {place.city}
                {place.dish ? ` · ${place.dish.slice(0, 30)}` : ''}
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {place.tags.slice(0, 3).map(t => (
                  <span key={t} className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${TAG_COLORS[t] || 'bg-parchment text-brown-600'}`}>
                    {t}
                  </span>
                ))}
              </div>
            </div>
            {/* rating + date */}
            <div className="flex flex-col items-end gap-1 flex-shrink-0">
              {place.rating !== null && (
                <span className="font-display font-bold text-lg text-brown-900">{place.rating.toFixed(1)}</span>
              )}
              <span className="text-[10px] text-brown-400">{timeAgo(place.created_at)}</span>
            </div>
          </button>
        ))}
      </div>

    </div>
  )
}
