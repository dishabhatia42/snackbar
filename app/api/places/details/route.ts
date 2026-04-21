import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const placeId = req.nextUrl.searchParams.get('place_id')
  if (!placeId) return NextResponse.json({ error: 'missing place_id' }, { status: 400 })

  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY
  const fields = 'place_id,name,formatted_address,geometry,vicinity'
  const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=${fields}&key=${key}`

  const res = await fetch(url)
  const data = await res.json()
  return NextResponse.json(data)
}
