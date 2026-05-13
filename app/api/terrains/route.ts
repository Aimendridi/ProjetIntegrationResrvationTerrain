import { createClient } from '@/lib/supabase/server'
import { getAuthTokenPayload } from '@/lib/server-auth'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const searchParams = request.nextUrl.searchParams

    const city = searchParams.get('city')
    const sport = searchParams.get('sport')
    const minPrice = searchParams.get('minPrice')
    const maxPrice = searchParams.get('maxPrice')

    let query = supabase
      .from('terrains')
      .select('*')
      .eq('is_active', true)

    if (city) {
      query = query.ilike('location_city', `%${city}%`)
    }

    if (sport) {
      query = query.contains('sport_types', [sport])
    }

    if (minPrice) {
      query = query.gte('price_per_hour', parseFloat(minPrice))
    }

    if (maxPrice) {
      query = query.lte('price_per_hour', parseFloat(maxPrice))
    }

    const { data, error } = await query.order('rating', { ascending: false })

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

    // Check if user is an owner or admin
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', authUser.userId)
      .single()

    if (userData?.role !== 'owner' && userData?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { data, error } = await supabase
      .from('terrains')
      .insert({
        owner_id: authUser.userId,
        ...body,
      })
      .select()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data[0], { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
