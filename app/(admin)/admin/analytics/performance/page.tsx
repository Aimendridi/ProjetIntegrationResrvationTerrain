'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { MapPin, Star, Users } from 'lucide-react'

interface DashboardStats {
  totalUsers: number
  totalTerrains: number
  averageRating: number
}

export default function PerformanceMetricsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)

  useEffect(() => {
    fetch('/api/admin/stats')
      .then((response) => response.ok ? response.json() : null)
      .then(setStats)
  }, [])

  const terrainsPerUser = stats?.totalUsers
    ? stats.totalTerrains / stats.totalUsers
    : 0

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/40 bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/admin/dashboard" className="font-bold text-2xl text-primary">
            SmartTerrain Admin
          </Link>
          <Link href="/admin/analytics">
            <Button variant="ghost">Analytics</Button>
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Performance Metrics</h1>
          <p className="text-muted-foreground">Quality and supply indicators for the marketplace.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Star className="h-4 w-4" />
                Average Rating
              </CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{(stats?.averageRating || 0).toFixed(1)}</CardContent>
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
                <Users className="h-4 w-4" />
                Terrains Per User
              </CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{terrainsPerUser.toFixed(2)}</CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
