import { createClient } from '@/lib/supabase/server'
import { getAuthTokenPayload } from '@/lib/server-auth'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const authUser = await getAuthTokenPayload()

    if (!authUser?.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data, error } = await supabase
      .from('reservations')
      .select('*, terrains(*)')
      .eq('client_id', authUser.userId)
      .order('start_time', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const authUser = await getAuthTokenPayload()

    if (!authUser?.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()

    // Calculate duration in hours
    const start = new Date(body.start_time)
    const end = new Date(body.end_time)
    const durationHours = Math.round(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60)
    )

    // Get terrain to verify pricing
    const { data: terrain } = await supabase
      .from('terrains')
      .select('price_per_hour')
      .eq('id', body.terrain_id)
      .single()

    if (!terrain) {
      return NextResponse.json({ error: 'Terrain not found' }, { status: 404 })
    }

    // Create reservation
    const { data, error } = await supabase
      .from('reservations')
      .insert({
        client_id: authUser.userId,
        terrain_id: body.terrain_id,
        start_time: body.start_time,
        end_time: body.end_time,
        duration_hours: durationHours,
        price_total: body.price_total,
        notes: body.notes,
        status: 'pending',
      })
      .select()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Create notification for owner
    const { data: terrainData } = await supabase
      .from('terrains')
      .select('owner_id')
      .eq('id', body.terrain_id)
      .single()

    if (terrainData?.owner_id) {
      await supabase.from('notifications').insert({
        user_id: terrainData.owner_id,
        type: 'booking',
        title: 'New Reservation',
        message: `A new reservation has been made for your terrain`,
        related_reservation_id: data[0].id,
        related_terrain_id: body.terrain_id,
      })
    }

    return NextResponse.json(data[0], { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
