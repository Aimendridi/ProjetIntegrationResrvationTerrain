'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DollarSign, TrendingUp } from 'lucide-react'

interface DashboardStats {
  totalReservations: number
  totalRevenue: number
}

export default function RevenueReportsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)

  useEffect(() => {
    fetch('/api/admin/stats')
      .then((response) => response.ok ? response.json() : null)
      .then(setStats)
  }, [])

  const averageOrderValue = stats?.totalReservations
    ? stats.totalRevenue / stats.totalReservations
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
          <h1 className="text-4xl font-bold mb-2">Revenue Reports</h1>
          <p className="text-muted-foreground">Current revenue totals from completed platform reservations.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <DollarSign className="h-4 w-4" />
                Total Revenue
              </CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{(stats?.totalRevenue || 0).toFixed(2)} DT</CardContent>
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
              <CardTitle className="text-base">Average Booking Value</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{averageOrderValue.toFixed(2)} DT</CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
