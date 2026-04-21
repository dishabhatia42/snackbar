'use client'
import { useState, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { supabase, Place, WishlistItem } from '@/lib/supabase'
import TopBar from '@/components/TopBar'
import BottomNav from '@/components/BottomNav'
import PlaceCard from '@/components/PlaceCard'
import JournalView from '@/components/JournalView'
import WishlistView from '@/components/WishlistView'
import AddEditDrawer from '@/components/AddEditDrawer'
import AddWishlistDrawer from '@/components/AddWishlistDrawer'

// Dynamic import so Google Maps only loads client-side
const MapView = dynamic(() => import('@/components/MapView'), { ssr: false })

type View = 'map' | 'journal' | 'wishlist'

export default function Home() {
  const [places, setPlaces] = useState<Place[]>([])
  const [wishlist, setWishlist] = useState<WishlistItem[]>([])
  const [view, setView] = useState<View>('map')
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [editingPlace, setEditingPlace] = useState<Place | null | undefined>(undefined) // undefined = closed, null = new
  const [editingWishlist, setEditingWishlist] = useState<WishlistItem | null | undefined>(undefined) // undefined = closed, null = new
  const [filterTags, setFilterTags] = useState<string[]>([])
  const [filterCity, setFilterCity] = useState('')
  const [loading, setLoading] = useState(true)

  // Load all places and wishlist from Supabase
  useEffect(() => {
    Promise.all([
      supabase.from('places').select('*').order('created_at', { ascending: false }),
      supabase.from('wishlist').select('*').order('created_at', { ascending: false }),
    ]).then(([{ data: placesData }, { data: wishlistData }]) => {
      setPlaces((placesData as Place[]) || [])
      setWishlist((wishlistData as WishlistItem[]) || [])
      setLoading(false)
    })
  }, [])

  // Unique cities for the city selector
  const cities = Array.from(new Set(places.map(p => p.city).filter(Boolean))).sort()

  // Filtered count for badge
  const filteredCount = places.filter(p => {
    if (filterCity && p.city.toLowerCase() !== filterCity.toLowerCase()) return false
    if (filterTags.length === 0) return true
    return filterTags.some(t => p.tags.includes(t))
  }).length

  function toggleTag(tag: string) {
    setFilterTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])
  }

  const handleSelectPin = useCallback((place: Place | null) => {
    setSelectedPlace(place)
  }, [])

  function handleSave(saved: Place) {
    setPlaces(prev => {
      const idx = prev.findIndex(p => p.id === saved.id)
      if (idx >= 0) { const next = [...prev]; next[idx] = saved; return next }
      return [saved, ...prev]
    })
    setEditingPlace(undefined)
    setSelectedPlace(saved)
    setView('map')
  }

  function handleDelete(id: string) {
    setPlaces(prev => prev.filter(p => p.id !== id))
    setEditingPlace(undefined)
    setSelectedPlace(null)
  }

  function openEdit(place: Place) {
    setSelectedPlace(null)
    setEditingPlace(place)
  }

  function handleWishlistSave(saved: WishlistItem) {
    setWishlist(prev => {
      const idx = prev.findIndex(w => w.id === saved.id)
      if (idx >= 0) { const next = [...prev]; next[idx] = saved; return next }
      return [saved, ...prev]
    })
    setEditingWishlist(undefined)
  }

  function handleWishlistDelete(id: string) {
    setWishlist(prev => prev.filter(w => w.id !== id))
    setEditingWishlist(undefined)
  }

  if (loading) {
    return (
      <div className="h-screen-safe bg-parchment flex flex-col items-center justify-center gap-3">
        <div className="font-display text-3xl text-terracotta">Snackbar</div>
        <div className="text-brown-400 text-sm">Loading your places…</div>
      </div>
    )
  }

  return (
    <main className="h-screen-safe relative overflow-hidden bg-parchment">

      {/* Map — always mounted so it doesn't re-init on tab switch */}
      <div className={`absolute inset-0 ${view === 'map' ? 'z-0' : 'z-[-1] invisible'}`}>
        <MapView
          places={places}
          selectedId={selectedPlace?.id || null}
          onSelect={handleSelectPin}
          filterTags={filterTags}
          filterCity={filterCity}
        />
      </div>

      {/* Journal view */}
      {view === 'journal' && (
        <div className="absolute inset-0 z-0 pt-44 bg-parchment" style={{ paddingBottom: 'max(calc(64px + env(safe-area-inset-bottom)), 80px)' }}>
          <JournalView
            places={places}
            filterTags={filterTags}
            filterCity={filterCity}
            onEdit={openEdit}
          />
        </div>
      )}

      {/* Wishlist view */}
      {view === 'wishlist' && (
        <div className="absolute inset-0 z-0 pt-44 bg-parchment" style={{ paddingBottom: 'max(calc(64px + env(safe-area-inset-bottom)), 80px)' }}>
          <WishlistView
            items={wishlist}
            onEdit={(item) => setEditingWishlist(item)}
          />
        </div>
      )}

      {/* Top bar — always visible */}
      <TopBar
        cities={cities}
        filterCity={filterCity}
        filterTags={filterTags}
        onCityChange={setFilterCity}
        onTagToggle={toggleTag}
        count={filteredCount}
      />

      {/* Floating place card (map view, pin selected) */}
      {view === 'map' && selectedPlace && (
        <PlaceCard
          place={selectedPlace}
          onEdit={openEdit}
          onClose={() => setSelectedPlace(null)}
        />
      )}

      {/* Bottom nav */}
      <BottomNav
        view={view}
        onViewChange={(v) => { setView(v); setSelectedPlace(null) }}
      />

      {/* Add / Edit place drawer */}
      {editingPlace !== undefined && (
        <AddEditDrawer
          place={editingPlace}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={() => setEditingPlace(undefined)}
        />
      )}

      {/* Add / Edit wishlist drawer */}
      {editingWishlist !== undefined && (
        <AddWishlistDrawer
          item={editingWishlist}
          onSave={handleWishlistSave}
          onDelete={handleWishlistDelete}
          onClose={() => setEditingWishlist(undefined)}
        />
      )}

      {/* Floating + button — always visible, context-aware per tab */}
      <button
        onClick={() => {
          setSelectedPlace(null)
          if (view === 'wishlist') setEditingWishlist(null)
          else setEditingPlace(null)
        }}
        className="absolute right-5 z-10 w-12 h-12 bg-terracotta rounded-full flex items-center justify-center
          text-white text-2xl shadow-lg shadow-terracotta/40 transition-transform active:scale-95"
        style={{ bottom: 'max(calc(64px + env(safe-area-inset-bottom) + 12px), 88px)' }}
      >
        +
      </button>

      {/* Empty state hint on map */}
      {view === 'map' && places.length === 0 && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-10
          bg-white rounded-2xl px-5 py-3 shadow-md text-center pointer-events-none">
          <div className="text-sm text-brown-600">Tap <span className="text-terracotta font-semibold">+</span> to log your first place ✨</div>
        </div>
      )}
    </main>
  )
}
