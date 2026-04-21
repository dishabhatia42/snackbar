'use client'
import { useEffect, useState } from 'react'

declare global {
  interface Window { google: typeof google; initGoogleMaps: () => void }
}

let loaded = false
let callbacks: Array<() => void> = []

export function useGoogleMaps() {
  const [ready, setReady] = useState(loaded)

  useEffect(() => {
    if (loaded) { setReady(true); return }

    callbacks.push(() => setReady(true))

    if (document.getElementById('gmaps-script')) return

    window.initGoogleMaps = () => {
      loaded = true
      callbacks.forEach(cb => cb())
      callbacks = []
    }

    const script = document.createElement('script')
    script.id = 'gmaps-script'
    script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY}&libraries=places&callback=initGoogleMaps`
    script.async = true
    document.head.appendChild(script)
  }, [])

  return ready
}
