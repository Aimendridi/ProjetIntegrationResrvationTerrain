// Centralized authentication service
import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export function getSupabaseClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase configuration')
  }
  return createBrowserClient(supabaseUrl, supabaseAnonKey)
}

export interface LoginResponse {
  success: boolean
  error?: string
  user?: {
    id: string
    email: string
    role: 'admin' | 'client' | 'owner'
  }
}

export interface SignUpResponse {
  success: boolean
  error?: string
}

export type UserRole = 'admin' | 'client' | 'owner'

export function normalizeUserRole(role?: string | null): UserRole {
  const normalizedRole = role?.trim().toLowerCase()

  if (normalizedRole === 'admin' || normalizedRole === 'owner') {
    return normalizedRole
  }

  return 'client'
}

export function getDashboardPathForRole(role?: string | null) {
  const normalizedRole = normalizeUserRole(role)

  if (normalizedRole === 'admin') {
    return '/admin/dashboard'
  }

  if (normalizedRole === 'owner') {
    return '/owner/dashboard'
  }

  return '/dashboard'
}

// Database-based authentication (fallback and primary method)
export async function loginWithDatabase(
  email: string,
  password: string
): Promise<LoginResponse> {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()
    
    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Login failed',
      }
    }

    return {
      success: true,
      user: data.user,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error',
    }
  }
}

export async function signUpWithDatabase(
  email: string,
  password: string,
  firstName?: string,
  lastName?: string
): Promise<SignUpResponse> {
  try {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        email, 
        password,
        first_name: firstName,
        last_name: lastName,
      }),
    })

    const data = await response.json()
    
    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Sign up failed',
      }
    }

    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error',
    }
  }
}

export async function logout(): Promise<void> {
  try {
    await fetch('/api/auth/logout', { method: 'POST' })
  } catch (error) {
    console.error('Logout error:', error)
  }
}

export function getStoredUser() {
  if (typeof window === 'undefined') return null
  
  const storedEmail = localStorage.getItem('user_email')
  const storedRole = localStorage.getItem('user_role')
  const storedId = localStorage.getItem('user_id')
  const token = localStorage.getItem('auth_token')

  if (token && storedEmail) {
    return {
      id: storedId,
      email: storedEmail,
      role: (storedRole as 'admin' | 'client' | 'owner') || 'client',
    }
  }

  return null
}

export function clearStoredAuth() {
  if (typeof window === 'undefined') return
  
  localStorage.removeItem('auth_token')
  localStorage.removeItem('user_email')
  localStorage.removeItem('user_role')
  localStorage.removeItem('user_id')
}
