'use client'
import { useState, useEffect } from 'react'
import { supabase, WishlistItem } from '@/lib/supabase'
import { usePlaces, Prediction } from '@/lib/usePlaces'

const TAGS = [
  { id: 'must-try',    label: '🔥 Must Try' },
  { id: 'date-night',  label: '💫 Date Night' },
  { id: 'with-family', label: '👨‍👩‍👧 With Family' },
  { id: 'solo',        label: '🧘 Solo' },
  { id: 'trending',    label: '📈 Trending' },
  { id: 'cheap-eats',  label: '💰 Cheap Eats' },
  { id: 'splurge',     label: '✨ Worth the Splurge' },
  { id: 'brunch',      label: '🥂 Brunch' },
]

type Props = {
  item?: WishlistItem | null
  onSave: (item: WishlistItem) => void
  onDelete?: (id: string) => void
  onClose: () => void
}

export default function AddWishlistDrawer({ item, onSave, onDelete, onClose }: Props) {
  const isEdit = !!item

  const [name, setName] = useState(item?.name || '')
  const [city, setCity] = useState(item?.city || '')
  const [address, setAddress] = useState(item?.address || '')
  const [lat, setLat] = useState<number | null>(item?.lat || null)
  const [lng, setLng] = useState<number | null>(item?.lng || null)
  const [googlePlaceId, setGooglePlaceId] = useState(item?.google_place_id || null)
  const [notes, setNotes] = useState(item?.notes || '')
  const [tags, setTags] = useState<string[]>(item?.tags || [])
  const [saving, setSaving] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [locationLocked, setLocationLocked] = useState(isEdit)

  const { predictions, search, getDetails, clear } = usePlaces()

  useEffect(() => {
    setShowSuggestions(predictions.length > 0)
  }, [predictions])

  async function selectPrediction(p: Prediction) {
    setName(p.structured_formatting.main_text)
    clear()
    setShowSuggestions(false)
    const detail = await getDetails(p.place_id)
    if (detail) {
      setAddress(detail.formatted_address)
      setCity(detail.city)
      setLat(detail.lat)
      setLng(detail.lng)
      setGooglePlaceId(detail.place_id)
      setLocationLocked(true)
    }
  }

  function toggleTag(id: string) {
    setTags(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id])
  }

  async function handleSave() {
    if (!name.trim()) return alert('Please search and select a restaurant name.')
    if (lat === null || lng === null) return alert('Please select a place from the suggestions so we can pin it.')
    setSaving(true)
    const payload = {
      name: name.trim(), city, address,
      lat: lat!, lng: lng!,
      google_place_id: googlePlaceId,
      notes: notes.trim() || null,
      tags,
    }
    let result
    if (isEdit && item) {
      const { data, error } = await supabase.from('wishlist').update(payload).eq('id', item.id).select().single()
      if (error) { alert('Error saving: ' + error.message); setSaving(false); return }
      result = data
    } else {
      const { data, error } = await supabase.from('wishlist').insert(payload).select().single()
      if (error) { alert('Error saving: ' + error.message); setSaving(false); return }
      result = data
    }
    setSaving(false)
    onSave(result as WishlistItem)
  }

  async function handleDelete() {
    if (!item || !confirm('Remove from wishlist?')) return
    await supabase.from('wishlist').delete().eq('id', item.id)
    onDelete?.(item.id)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="w-full bg-white rounded-t-3xl max-h-[92vh] overflow-y-auto no-scrollbar shadow-2xl"
        style={{ animation: 'slideUp 0.3s cubic-bezier(0.32,0.72,0,1)' }}>

        {/* handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-brown-200 rounded-full" />
        </div>

        <div className="px-5 pb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl text-brown-900">
              {isEdit ? 'Edit radar item' : 'Add to radar'}
            </h2>
            <button onClick={onClose} className="text-brown-400 text-2xl leading-none">×</button>
          </div>

          {/* Restaurant search */}
          <label className="block text-xs font-medium text-brown-600 uppercase tracking-wider mb-1.5">
            Restaurant / Cafe
          </label>
          <div className="relative">
            <input
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); if (!locationLocked) search(e.target.value) }}
              onFocus={() => { if (locationLocked) { setLocationLocked(false); setLat(null); setLng(null) } }}
              placeholder="Search for a place…"
              className="w-full px-4 py-3 rounded-xl border border-brown-200 bg-parchment text-brown-900 text-sm focus:outline-none focus:border-terracotta"
            />
            {locationLocked && (
              <span className="absolute right-3 top-3 text-sage text-xs">📍 pinned</span>
            )}
            {showSuggestions && (
              <div className="absolute top-full left-0 right-0 bg-white border border-brown-200 rounded-xl mt-1 z-10 overflow-hidden shadow-lg">
                {predictions.map(p => (
                  <button key={p.place_id} onClick={() => selectPrediction(p)}
                    className="w-full text-left px-4 py-3 text-sm border-b border-brown-100 last:border-0 hover:bg-parchment">
                    <div className="font-medium text-brown-900">{p.structured_formatting.main_text}</div>
                    <div className="text-xs text-brown-400 mt-0.5">{p.structured_formatting.secondary_text}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Tags */}
          <label className="block text-xs font-medium text-brown-600 uppercase tracking-wider mb-2 mt-4">
            Why do you want to go?
          </label>
          <div className="flex flex-wrap gap-2">
            {TAGS.map(tag => (
              <button key={tag.id} onClick={() => toggleTag(tag.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  tags.includes(tag.id)
                    ? 'bg-terracotta-pale text-terracotta border-terracotta'
                    : 'bg-white text-brown-600 border-brown-200'
                }`}>
                {tag.label}
              </button>
            ))}
          </div>

          {/* Notes */}
          <label className="block text-xs font-medium text-brown-600 uppercase tracking-wider mb-1.5 mt-4">
            Notes
          </label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Heard it's great for Sunday brunch…"
            rows={2}
            className="w-full px-4 py-3 rounded-xl border border-brown-200 bg-parchment text-brown-900 text-sm focus:outline-none focus:border-terracotta resize-none"
          />

          {/* Save */}
          <button onClick={handleSave} disabled={saving}
            className="w-full mt-5 py-4 bg-terracotta text-white rounded-2xl font-medium text-base disabled:opacity-60">
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add to radar 📡'}
          </button>

          {/* Delete */}
          {isEdit && (
            <button onClick={handleDelete}
              className="w-full mt-2 py-3 text-sm text-brown-400 hover:text-red-500 transition-colors">
              Remove from radar
            </button>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
