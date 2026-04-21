'use client'
import { WishlistItem } from '@/lib/supabase'

const TAG_COLORS: Record<string, string> = {
  'date-night': 'bg-pink-50 text-pink-700',
  'with-family': 'bg-blue-50 text-blue-700',
  'solo': 'bg-amber-50 text-amber-700',
  'must-try': 'bg-terracotta-pale text-terracotta',
  'trending': 'bg-purple-50 text-purple-700',
  'cheap-eats': 'bg-sage-pale text-sage',
  'splurge': 'bg-amber-50 text-amber-700',
  'brunch': 'bg-pink-50 text-pink-700',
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
  items: WishlistItem[]
  onEdit: (item: WishlistItem) => void
}

export default function WishlistView({ items, onEdit }: Props) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-brown-400">
        <div className="text-5xl">🔖</div>
        <div className="font-display text-xl text-brown-600">Nothing on your radar yet</div>
        <div className="text-sm">Tap + to add a place you want to visit</div>
      </div>
    )
  }

  return (
    <div className="overflow-y-auto no-scrollbar h-full pb-4">
      <div className="flex flex-col gap-3 px-3 pt-3">
        {items.map(item => (
          <button key={item.id} onClick={() => onEdit(item)}
            className="bg-white rounded-2xl p-3 flex gap-3 items-center text-left shadow-sm w-full">
            {/* icon */}
            <div className="w-[68px] h-[68px] rounded-xl overflow-hidden flex-shrink-0 bg-parchment flex items-center justify-center text-3xl">
              🔖
            </div>
            {/* body */}
            <div className="flex-1 min-w-0">
              <div className="font-display font-semibold text-brown-900 truncate">{item.name}</div>
              <div className="text-xs text-brown-400 mt-0.5 mb-1.5">
                {item.city || 'Unknown city'}
                {item.notes ? ` · ${item.notes.slice(0, 35)}` : ''}
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {item.tags.slice(0, 3).map(t => (
                  <span key={t} className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${TAG_COLORS[t] || 'bg-parchment text-brown-600'}`}>
                    {t.replace('-', ' ')}
                  </span>
                ))}
              </div>
            </div>
            {/* date */}
            <div className="flex flex-col items-end gap-1 flex-shrink-0">
              <span className="text-[10px] text-brown-400">{timeAgo(item.created_at)}</span>
            </div>
          </button>
        ))}
      </div>

    </div>
  )
}
