'use client'
import Image from 'next/image'
import { Place } from '@/lib/supabase'

const TAG_LABELS: Record<string, string> = {
  breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', cafe: 'Cafe',
  romantic: 'Romantic', friends: 'Friends', comeback: 'Come Back',
  outdoor: 'Outdoor', livemusic: 'Live Music', workfriendly: 'Work Friendly',
  quickbite: 'Quick Bite', splurge: 'Worth the Splurge',
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 7) return `${days} days ago`
  if (days < 30) return `${Math.floor(days / 7)}w ago`
  if (days < 365) return `${Math.floor(days / 30)}mo ago`
  return `${Math.floor(days / 365)}y ago`
}

type Props = {
  place: Place
  onEdit: (place: Place) => void
  onClose: () => void
}

export default function PlaceCard({ place, onEdit, onClose }: Props) {
  const photo = place.photos?.[0]

  return (
    <div className="absolute bottom-20 left-3 right-3 z-20 animate-slide-up">
      <div className="bg-white rounded-2xl overflow-hidden shadow-xl flex gap-3 p-3 items-center">
        {/* photo */}
        <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-parchment flex items-center justify-center text-2xl">
          {photo
            ? <Image src={photo} alt={place.name} width={64} height={64} className="object-cover w-full h-full" />
            : '🍽'}
        </div>

        {/* body */}
        <div className="flex-1 min-w-0">
          <div className="font-display font-semibold text-brown-900 text-base leading-tight truncate">
            {place.name}
          </div>
          {place.dish && (
            <div className="text-xs text-brown-600 mt-0.5 truncate italic">{place.dish}</div>
          )}
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className="text-xs bg-terracotta-pale text-terracotta font-medium px-2 py-0.5 rounded-full uppercase tracking-wide">
              Journaled {timeAgo(place.created_at)}
            </span>
          </div>
        </div>

        {/* right: score + edit */}
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          {place.rating !== null && (
            <div className="text-xl font-bold text-brown-900 font-display">{place.rating.toFixed(1)}</div>
          )}
          <button
            onClick={() => onEdit(place)}
            className="w-8 h-8 bg-terracotta rounded-full flex items-center justify-center text-white text-lg leading-none"
          >
            ✎
          </button>
        </div>
      </div>
    </div>
  )
}
