'use client'
import { useEffect, useRef, useCallback } from 'react'
import { useGoogleMaps } from '@/lib/useGoogleMaps'
import { Place } from '@/lib/supabase'

// Parchment map style
const MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#f0ebe0' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#7a5c44' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f0ebe0' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#e8ddd0' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#d4c4b0' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#ddd0bc' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c8d8e8' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#d4e0c8' }] },
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#c8b49a' }] },
  { featureType: 'landscape', elementType: 'geometry', stylers: [{ color: '#f0ebe0' }] },
]

function pinSVG(color: string, icon: string) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
    <svg width="44" height="56" viewBox="0 0 44 56" xmlns="http://www.w3.org/2000/svg">
      <path d="M22 0C10 0 0 10 0 22C0 38 22 56 22 56C22 56 44 38 44 22C44 10 34 0 22 0Z" fill="${color}"/>
      <circle cx="22" cy="22" r="14" fill="white" opacity="0.25"/>
      <text x="22" y="28" text-anchor="middle" font-size="16" fill="white">${icon}</text>
    </svg>
  `)}`
}

function getPinConfig(tags: string[]) {
  if (tags.includes('cafe')) return { color: '#b8822a', icon: '☕' }
  if (tags.includes('romantic')) return { color: '#993556', icon: '♥' }
  if (tags.includes('breakfast')) return { color: '#7a9068', icon: '🍳' }
  return { color: '#a83228', icon: '🍽' }
}

type Props = {
  places: Place[]
  selectedId: string | null
  onSelect: (place: Place | null) => void
  filterTags: string[]
  filterCity: string
}

export default function MapView({ places, selectedId, onSelect, filterTags, filterCity }: Props) {
  const mapsReady = useGoogleMaps()
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<google.maps.Map | null>(null)
  const markersRef = useRef<Map<string, google.maps.Marker>>(new Map())

  // Init map
  useEffect(() => {
    if (!mapsReady || !mapRef.current || mapInstanceRef.current) return
    mapInstanceRef.current = new google.maps.Map(mapRef.current, {
      center: { lat: 12.9716, lng: 77.5946 },
      zoom: 12,
      styles: MAP_STYLE,
      disableDefaultUI: true,
      zoomControl: true,
      zoomControlOptions: { position: google.maps.ControlPosition.RIGHT_BOTTOM },
      gestureHandling: 'greedy',
    })
    mapInstanceRef.current.addListener('click', () => onSelect(null))
  }, [mapsReady, onSelect])

  // Sync markers
  useEffect(() => {
    if (!mapInstanceRef.current) return
    const map = mapInstanceRef.current
    const existing = markersRef.current

    // filter places
    const visible = places.filter(p => {
      if (filterCity && p.city.toLowerCase() !== filterCity.toLowerCase()) return false
      if (filterTags.length === 0) return true
      return filterTags.some(t => p.tags.includes(t))
    })
    const visibleIds = new Set(visible.map(p => p.id))

    // remove stale
    existing.forEach((marker, id) => {
      if (!visibleIds.has(id)) { marker.setMap(null); existing.delete(id) }
    })

    // add/update
    visible.forEach(place => {
      if (existing.has(place.id)) return
      const cfg = getPinConfig(place.tags)
      const marker = new google.maps.Marker({
        position: { lat: place.lat, lng: place.lng },
        map,
        icon: { url: pinSVG(cfg.color, cfg.icon), scaledSize: new google.maps.Size(44, 56), anchor: new google.maps.Point(22, 56) },
        title: place.name,
      })
      marker.addListener('click', () => onSelect(place))
      existing.set(place.id, marker)
    })

    // fly to filtered set
    if (visible.length > 0) {
      const bounds = new google.maps.LatLngBounds()
      visible.forEach(p => bounds.extend({ lat: p.lat, lng: p.lng }))
      if (visible.length === 1) map.panTo({ lat: visible[0].lat, lng: visible[0].lng })
      else map.fitBounds(bounds, { top: 120, bottom: 200, left: 20, right: 20 })
    }
  }, [places, filterTags, filterCity])

  // Pan to selected
  useEffect(() => {
    if (!selectedId || !mapInstanceRef.current) return
    const place = places.find(p => p.id === selectedId)
    if (place) mapInstanceRef.current.panTo({ lat: place.lat, lng: place.lng })
  }, [selectedId, places])

  return <div ref={mapRef} className="absolute inset-0" />
}
