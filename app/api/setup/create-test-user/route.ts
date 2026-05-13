import { createClient } from '@/lib/supabase/server'
import { getSupabaseConfig } from '@/lib/supabase/config'
import { NextResponse } from 'next/server'
import crypto from 'crypto'

export async function POST(request: Request) {
  try {
    const { email, password, role = 'client' } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      )
    }

    const config = getSupabaseConfig()

    if (!config.ok) {
      return NextResponse.json(
        { error: config.error },
        { status: 503 },
      )
    }

    const supabase = await createClient()

    // Check if user already exists
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single()

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      )
    }

    // Create user directly in database (simpler approach that always works)
    const userId = crypto.randomUUID()
    const passwordHash = crypto.createHash('sha256').update(password).digest('hex')

    const { error: dbError } = await supabase
      .from('users')
      .insert({
        id: userId,
        email,
        password_hash: passwordHash,
        role: role as 'admin' | 'client' | 'owner',
        email_verified: true,
        is_active: true,
        first_name: 'Test',
        last_name: 'User',
      })

    if (dbError) {
      console.error('[v0] DB error:', dbError)
      return NextResponse.json(
        { error: dbError.message || 'Failed to create user in database' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Test user created successfully!',
      user: {
        id: userId,
        email,
        role,
      },
    })
  } catch (error) {
    console.error('[v0] Error creating test user:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
