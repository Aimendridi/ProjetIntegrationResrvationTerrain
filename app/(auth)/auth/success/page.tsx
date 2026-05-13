'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function AuthSuccessPage() {
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function checkUserAndRedirect() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
          router.push('/auth/login')
          return
        }

        // For now, redirect all users to their respective dashboards
        // In a real app, you would check the user's role from your users table
        const response = await fetch('/api/auth/user-info')
        const userData = await response.json()

        if (userData.role === 'owner') {
          router.push('/owner/dashboard')
        } else if (userData.role === 'admin') {
          router.push('/admin/dashboard')
        } else {
          router.push('/dashboard')
        }
      } catch (error) {
        console.error('Error checking user:', error)
        router.push('/dashboard')
      }
    }

    checkUserAndRedirect()
  }, [router, supabase])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-2">Redirecting...</h1>
        <p className="text-muted-foreground">Setting up your account</p>
      </div>
    </div>
  )
}
