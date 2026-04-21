'use client'
import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { supabase, Place } from '@/lib/supabase'
import { usePlaces, Prediction } from '@/lib/usePlaces'

const TAGS = [
  { id: 'breakfast', label: '☀ Breakfast' },
  { id: 'lunch',     label: '🌤 Lunch' },
  { id: 'dinner',    label: '🌙 Dinner' },
  { id: 'cafe',      label: '☕ Cafe' },
  { id: 'romantic',  label: '💫 Romantic' },
  { id: 'friends',   label: '👯 Friends' },
  { id: 'comeback',  label: '♥ Come Back' },
  { id: 'outdoor',   label: '🌿 Outdoor' },
  { id: 'livemusic', label: '🎶 Live Music' },
  { id: 'workfriendly', label: '💻 Work Friendly' },
  { id: 'quickbite', label: '⚡ Quick Bite' },
  { id: 'splurge',   label: '✨ Worth the Splurge' },
]

type Props = {
  place?: Place | null
  onSave: (place: Place) => void
  onDelete?: (id: string) => void
  onClose: () => void
}

export default function AddEditDrawer({ place, onSave, onDelete, onClose }: Props) {
  const isEdit = !!place

  const [name, setName] = useState(place?.name || '')
  const [city, setCity] = useState(place?.city || '')
  const [address, setAddress] = useState(place?.address || '')
  const [lat, setLat] = useState<number | null>(place?.lat || null)
  const [lng, setLng] = useState<number | null>(place?.lng || null)
  const [googlePlaceId, setGooglePlaceId] = useState(place?.google_place_id || null)
  const [dish, setDish] = useState(place?.dish || '')
  const [notes, setNotes] = useState(place?.notes || '')
  const [rating, setRating] = useState<number>(place?.rating || 0)
  const [tags, setTags] = useState<string[]>(place?.tags || [])
  const [photos, setPhotos] = useState<string[]>(place?.photos || [])
  const [saving, setSaving] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [locationLocked, setLocationLocked] = useState(isEdit)

  const { predictions, search, getDetails, clear } = usePlaces()
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (predictions.length > 0) setShowSuggestions(true)
    else setShowSuggestions(false)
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

  async function handlePhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || [])
    for (const file of files) {
      const ext = file.name.split('.').pop()
      const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
      const { error } = await supabase.storage.from('snackbar-photos').upload(path, file)
      if (!error) {
        const { data } = supabase.storage.from('snackbar-photos').getPublicUrl(path)
        setPhotos(prev => [...prev, data.publicUrl])
      }
    }
    e.target.value = ''
  }

  async function removePhoto(url: string) {
    const path = url.split('/snackbar-photos/')[1]
    await supabase.storage.from('snackbar-photos').remove([path])
    setPhotos(prev => prev.filter(p => p !== url))
  }

  async function handleSave() {
    if (!name.trim()) return alert('Please search and select a restaurant name.')
    if (lat === null || lng === null) return alert('Please select a place from the suggestions so we can pin it on the map.')
    setSaving(true)
    const payload = {
      name: name.trim(), city, address,
      lat: lat!, lng: lng!,
      google_place_id: googlePlaceId,
      dish: dish.trim() || null,
      notes: notes.trim() || null,
      rating: rating || null,
      tags, photos,
    }
    let result
    if (isEdit && place) {
      const { data, error } = await supabase.from('places').update(payload).eq('id', place.id).select().single()
      if (error) { alert('Error saving: ' + error.message); setSaving(false); return }
      result = data
    } else {
      const { data, error } = await supabase.from('places').insert(payload).select().single()
      if (error) { alert('Error saving: ' + error.message); setSaving(false); return }
      result = data
    }
    setSaving(false)
    onSave(result as Place)
  }

  async function handleDelete() {
    if (!place || !confirm('Delete this place?')) return
    await supabase.from('places').delete().eq('id', place.id)
    onDelete?.(place.id)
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
            <h2 className="font-display text-xl text-brown-900">{isEdit ? 'Edit place' : 'Log a place'}</h2>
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

          {/* What did you eat */}
          <label className="block text-xs font-medium text-brown-600 uppercase tracking-wider mb-1.5 mt-4">
            What did you eat?
          </label>
          <textarea
            value={dish}
            onChange={e => setDish(e.target.value)}
            placeholder="Masala dosa, filter coffee…"
            rows={2}
            className="w-full px-4 py-3 rounded-xl border border-brown-200 bg-parchment text-brown-900 text-sm focus:outline-none focus:border-terracotta resize-none"
          />

          {/* Rating */}
          <label className="block text-xs font-medium text-brown-600 uppercase tracking-wider mb-2 mt-4">
            Rating
          </label>
          <div className="flex items-center gap-3">
            <div className="flex gap-1">
              {[...Array(10)].map((_, i) => (
                <button key={i} onClick={() => setRating(i + 1)}
                  className={`w-7 h-7 rounded-full text-xs font-semibold transition-all ${
                    i < rating ? 'bg-terracotta text-white' : 'bg-parchment text-brown-400 border border-brown-200'
                  }`}>
                  {i + 1}
                </button>
              ))}
            </div>
            {rating > 0 && <span className="text-lg font-bold font-display text-brown-900">{rating}.0</span>}
          </div>

          {/* Tags */}
          <label className="block text-xs font-medium text-brown-600 uppercase tracking-wider mb-2 mt-4">
            Tags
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

          {/* Photos */}
          <label className="block text-xs font-medium text-brown-600 uppercase tracking-wider mb-2 mt-4">
            Photos
          </label>
          <div className="flex gap-2 flex-wrap">
            {photos.map(url => (
              <div key={url} className="relative w-20 h-20 rounded-xl overflow-hidden">
                <Image src={url} alt="" fill className="object-cover" />
                <button onClick={() => removePhoto(url)}
                  className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full text-white text-xs flex items-center justify-center">
                  ×
                </button>
              </div>
            ))}
            <button onClick={() => fileRef.current?.click()}
              className="w-20 h-20 rounded-xl border-2 border-dashed border-brown-300 bg-parchment flex items-center justify-center text-brown-400 text-2xl">
              +
            </button>
            <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handlePhotos} />
          </div>

          {/* Notes */}
          <label className="block text-xs font-medium text-brown-600 uppercase tracking-wider mb-1.5 mt-4">
            Notes
          </label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Any thoughts…"
            rows={2}
            className="w-full px-4 py-3 rounded-xl border border-brown-200 bg-parchment text-brown-900 text-sm focus:outline-none focus:border-terracotta resize-none"
          />

          {/* Save */}
          <button onClick={handleSave} disabled={saving}
            className="w-full mt-5 py-4 bg-terracotta text-white rounded-2xl font-medium text-base disabled:opacity-60">
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Save to my log ✓'}
          </button>

          {/* Delete */}
          {isEdit && (
            <button onClick={handleDelete}
              className="w-full mt-2 py-3 text-sm text-brown-400 hover:text-red-500 transition-colors">
              Delete this place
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
