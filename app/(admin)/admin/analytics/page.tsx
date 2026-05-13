'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DollarSign, MapPin, TrendingUp, Users } from 'lucide-react'

interface DashboardStats {
  totalUsers: number
  totalTerrains: number
  totalReservations: number
  totalRevenue: number
  averageRating: number
}

export default function AdminAnalyticsPage() {
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      try {
        const response = await fetch('/api/admin/stats')

        if (response.status === 401 || response.status === 403) {
          router.push('/auth/login')
          return
        }

        if (response.ok) {
          setStats(await response.json())
        }
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [router])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/40 bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/admin/dashboard" className="font-bold text-2xl text-primary">
            SmartTerrain Admin
          </Link>
          <Link href="/admin/dashboard">
            <Button variant="ghost">Back</Button>
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Platform Analytics</h1>
          <p className="text-muted-foreground">A quick read on platform activity and quality.</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-4 w-4" />
                Users
              </CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{stats?.totalUsers || 0}</CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4" />
                Terrains
              </CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{stats?.totalTerrains || 0}</CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4" />
                Reservations
              </CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{stats?.totalReservations || 0}</CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <DollarSign className="h-4 w-4" />
                Revenue
              </CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{(stats?.totalRevenue || 0).toFixed(0)} DT</CardContent>
          </Card>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Link href="/admin/analytics/revenue">
            <Button variant="outline" className="w-full justify-start">Revenue Reports</Button>
          </Link>
          <Link href="/admin/analytics/performance">
            <Button variant="outline" className="w-full justify-start">Performance Metrics</Button>
          </Link>
        </div>
      </main>
    </div>
  )
}
