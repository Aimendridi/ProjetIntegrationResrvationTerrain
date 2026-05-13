import { createClient } from '@/lib/supabase/server'

export async function getUserProfile(userId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) throw error
  return data
}

export async function getTerrains(filters?: {
  city?: string
  sport?: string
  minPrice?: number
  maxPrice?: number
}) {
  const supabase = await createClient()
  let query = supabase
    .from('terrains')
    .select('*')
    .eq('is_active', true)

  if (filters?.city) {
    query = query.eq('location_city', filters.city)
  }

  if (filters?.sport) {
    query = query.contains('sport_types', [filters.sport])
  }

  if (filters?.minPrice) {
    query = query.gte('price_per_hour', filters.minPrice)
  }

  if (filters?.maxPrice) {
    query = query.lte('price_per_hour', filters.maxPrice)
  }

  const { data, error } = await query.order('rating', { ascending: false })

  if (error) throw error
  return data
}

export async function getTerrainById(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('terrains')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

export async function getUserReservations(userId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('reservations')
    .select('*, terrains(*)')
    .eq('client_id', userId)
    .order('start_time', { ascending: false })

  if (error) throw error
  return data
}

export async function getTerrainReservations(terrainId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('reservations')
    .select('*')
    .eq('terrain_id', terrainId)
    .order('start_time', { ascending: true })

  if (error) throw error
  return data
}

export async function createReservation(
  clientId: string,
  terrainId: string,
  startTime: string,
  endTime: string,
  priceTotal: number,
  notes?: string
) {
  const supabase = await createClient()

  // Calculate duration
  const start = new Date(startTime)
  const end = new Date(endTime)
  const durationHours = Math.round(
    (end.getTime() - start.getTime()) / (1000 * 60 * 60)
  )

  const { data, error } = await supabase
    .from('reservations')
    .insert({
      client_id: clientId,
      terrain_id: terrainId,
      start_time: startTime,
      end_time: endTime,
      duration_hours: durationHours,
      price_total: priceTotal,
      notes,
      status: 'pending',
    })
    .select()

  if (error) throw error
  return data[0]
}

export async function getTerrainReviews(terrainId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('reviews')
    .select('*, users(first_name, last_name, avatar_url)')
    .eq('terrain_id', terrainId)
    .eq('is_approved', true)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function createReview(
  terrainId: string,
  authorId: string,
  rating: number,
  title: string,
  content: string,
  reservationId?: string
) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('reviews')
    .insert({
      terrain_id: terrainId,
      author_id: authorId,
      reservation_id: reservationId,
      rating,
      title,
      content,
      is_approved: true,
    })
    .select()

  if (error) throw error
  return data[0]
}

export async function getUserNotifications(userId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function markNotificationAsRead(notificationId: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)

  if (error) throw error
}

export async function getOwnerTerrains(ownerId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('terrains')
    .select('*')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}
