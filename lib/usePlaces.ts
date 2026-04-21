'use client'
import { useState, useCallback, useRef } from 'react'

export type Prediction = {
  place_id: string
  description: string
  structured_formatting: { main_text: string; secondary_text: string }
}

export type PlaceDetail = {
  place_id: string
  name: string
  formatted_address: string
  city: string
  lat: number
  lng: number
}

export function usePlaces() {
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [loading, setLoading] = useState(false)
  const timer = useRef<NodeJS.Timeout>()

  const search = useCallback((input: string) => {
    clearTimeout(timer.current)
    if (!input || input.length < 2) { setPredictions([]); return }
    timer.current = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/places?input=${encodeURIComponent(input)}`)
        const data = await res.json()
        setPredictions(data.predictions || [])
      } catch { setPredictions([]) }
      finally { setLoading(false) }
    }, 350)
  }, [])

  const getDetails = useCallback(async (placeId: string): Promise<PlaceDetail | null> => {
    try {
      const res = await fetch(`/api/places/details?place_id=${placeId}`)
      const data = await res.json()
      const r = data.result
      if (!r) return null
      const parts = r.formatted_address?.split(',') || []
      const city = parts[parts.length - 3]?.trim() || parts[1]?.trim() || ''
      return {
        place_id: r.place_id,
        name: r.name,
        formatted_address: r.formatted_address,
        city,
        lat: r.geometry.location.lat,
        lng: r.geometry.location.lng,
      }
    } catch { return null }
  }, [])

  const clear = useCallback(() => setPredictions([]), [])

  return { predictions, loading, search, getDetails, clear }
}
