'use client'

type View = 'map' | 'journal' | 'wishlist'

type Props = {
  view: View
  onViewChange: (v: View) => void
}

export default function BottomNav({ view, onViewChange }: Props) {
  return (
    <div className="absolute bottom-0 left-0 right-0 z-10 flex items-center justify-around
      bg-parchment/95 backdrop-blur border-t border-brown-200"
      style={{ minHeight: '64px', paddingBottom: 'max(env(safe-area-inset-bottom), 8px)' }}>

      {/* Map tab */}
      <button onClick={() => onViewChange('map')} className="flex flex-col items-center gap-1 flex-1 py-2">
        <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
          view === 'map' ? 'bg-terracotta' : 'bg-transparent'
        }`}>
          <svg width="18" height="18" fill="none" stroke={view === 'map' ? 'white' : '#9a7860'} strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M9 20l-5.5-3V4L9 7m0 13V7m0 13l6-3m-6-10l6 3m0 10V10m0 0l5.5-3v13L15 20"/>
          </svg>
        </div>
        <span className={`text-[10px] font-medium ${view === 'map' ? 'text-terracotta' : 'text-brown-400'}`}>Map</span>
      </button>

      {/* Journal tab */}
      <button onClick={() => onViewChange('journal')} className="flex flex-col items-center gap-1 flex-1 py-2">
        <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
          view === 'journal' ? 'bg-terracotta' : 'bg-transparent'
        }`}>
          <svg width="18" height="18" fill="none" stroke={view === 'journal' ? 'white' : '#9a7860'} strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M4 6h16M4 12h16M4 18h10"/>
          </svg>
        </div>
        <span className={`text-[10px] font-medium ${view === 'journal' ? 'text-terracotta' : 'text-brown-400'}`}>Journal</span>
      </button>

      {/* Wishlist tab */}
      <button onClick={() => onViewChange('wishlist')} className="flex flex-col items-center gap-1 flex-1 py-2">
        <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
          view === 'wishlist' ? 'bg-terracotta' : 'bg-transparent'
        }`}>
          <svg width="18" height="18" fill="none" stroke={view === 'wishlist' ? 'white' : '#9a7860'} strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
          </svg>
        </div>
        <span className={`text-[10px] font-medium ${view === 'wishlist' ? 'text-terracotta' : 'text-brown-400'}`}>Radar</span>
      </button>

    </div>
  )
}
