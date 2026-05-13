import { createClient } from '@/lib/supabase/server'
import { getAuthTokenPayload } from '@/lib/server-auth'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const supabase = await createClient()
    const authUser = await getAuthTokenPayload()

    if (!authUser?.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is admin
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', authUser.userId)
      .single()

    if (userData?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Get user count
    const { count: userCount } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })

    // Get terrain count
    const { count: terrainCount } = await supabase
      .from('terrains')
      .select('*', { count: 'exact', head: true })

    // Get reservation count and revenue
    const { data: reservations } = await supabase
      .from('reservations')
      .select('price_total')

    const reservationCount = reservations?.length || 0
    const totalRevenue = reservations?.reduce((sum, r) => sum + r.price_total, 0) || 0

    // Get average rating
    const { data: terrainRatings } = await supabase
      .from('terrains')
      .select('rating')

    const averageRating =
      terrainRatings && terrainRatings.length > 0
        ? terrainRatings.reduce((sum, t) => sum + t.rating, 0) / terrainRatings.length
        : 0

    return NextResponse.json({
      totalUsers: userCount || 0,
      totalTerrains: terrainCount || 0,
      totalReservations: reservationCount,
      totalRevenue,
      averageRating,
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
