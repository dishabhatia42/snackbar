import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Place = {
  id: string
  created_at: string
  updated_at: string
  name: string
  city: string
  address: string
  lat: number
  lng: number
  google_place_id: string | null
  dish: string | null
  notes: string | null
  rating: number | null          // 0–10, one decimal
  tags: string[]
  photos: string[]               // Supabase Storage public URLs
}

export type WishlistItem = {
  id: string
  created_at: string
  name: string
  city: string
  address: string
  lat: number
  lng: number
  google_place_id: string | null
  notes: string | null
  tags: string[]
}
