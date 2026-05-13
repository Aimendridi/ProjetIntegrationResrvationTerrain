import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const city = searchParams.get('city')
    const minPrice = searchParams.get('minPrice')
    const maxPrice = searchParams.get('maxPrice')
    const surface = searchParams.get('surface')
    const minRating = searchParams.get('minRating')
    const keyword = searchParams.get('keyword')

    const supabase = await createClient()

    let query = supabase
      .from('terrains')
      .select('*')
      .eq('is_active', true)

    // Apply filters
    if (city) {
      query = query.ilike('location_city', `%${city}%`)
    }

    if (keyword) {
      query = query.ilike('name', `%${keyword}%`)
    }

    if (surface) {
      query = query.eq('surface_type', surface)
    }

    if (minPrice) {
      query = query.gte('price_per_hour', parseFloat(minPrice))
    }

    if (maxPrice) {
      query = query.lte('price_per_hour', parseFloat(maxPrice))
    }

    if (minRating) {
      query = query.gte('rating', parseFloat(minRating))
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
