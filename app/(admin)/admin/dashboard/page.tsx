'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { clearStoredAuth, logout } from '@/lib/auth'
import {
  Users,
  MapPin,
  DollarSign,
  TrendingUp,
  LogOut,
  AlertTriangle,
} from 'lucide-react'

interface DashboardStats {
  totalUsers: number
  totalTerrains: number
  totalReservations: number
  totalRevenue: number
  averageRating: number
}

export default function AdminDashboard() {
  const router = useRouter()
  const [userEmail, setUserEmail] = useState('')
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const response = await fetch('/api/auth/user-info')

        if (!response.ok) {
          router.push('/auth/login')
          return
        }

        const user = await response.json()

        if (user.role !== 'admin') {
          router.push('/auth/login')
          return
        }

        localStorage.setItem('user_id', user.id)
        localStorage.setItem('user_email', user.email)
        localStorage.setItem('user_role', user.role)
        setUserEmail(user.email)

        // Fetch dashboard stats
        const statsResponse = await fetch('/api/admin/stats')
        if (statsResponse.ok) {
          const data = await statsResponse.json()
          setStats(data)
        }
      } catch (error) {
        console.error('Error loading data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [router])

  const handleLogout = async () => {
    await logout()
    clearStoredAuth()
    router.push('/')
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/" className="font-bold text-2xl text-primary">
            SmartTerrain Admin
          </Link>
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Platform overview and management tools for {userEmail}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Users className="w-4 h-4" />
                Total Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.totalUsers || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Active users</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Total Terrains
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.totalTerrains || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Listed fields</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                Reservations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {stats?.totalReservations || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Total bookings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {stats?.totalRevenue.toFixed(0) || 0} DT
              </div>
              <p className="text-xs text-muted-foreground mt-1">Total earned</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Avg Rating
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {stats?.averageRating.toFixed(1) || '0.0'}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Platform average</p>
            </CardContent>
          </Card>
        </div>

        {/* Management Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* User Management */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                User Management
              </CardTitle>
              <CardDescription>
                Manage user accounts and permissions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/admin/users">
                <Button variant="outline" className="w-full justify-start">
                  View All Users
                </Button>
              </Link>
              <Link href="/admin/users?role=owner">
                <Button variant="outline" className="w-full justify-start">
                  Manage Field Owners
                </Button>
              </Link>
              <Link href="/admin/users?role=client">
                <Button variant="outline" className="w-full justify-start">
                  View Players
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Terrain Management */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                Terrain Management
              </CardTitle>
              <CardDescription>
                Review and manage field listings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/admin/terrains">
                <Button variant="outline" className="w-full justify-start">
                  All Terrains
                </Button>
              </Link>
              <Link href="/admin/terrains?status=pending">
                <Button variant="outline" className="w-full justify-start">
                  Pending Approval
                </Button>
              </Link>
              <Link href="/admin/terrains?status=flagged">
                <Button variant="outline" className="w-full justify-start">
                  Flagged for Review
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Reservation Management */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-primary" />
                Reservation Management
              </CardTitle>
              <CardDescription>
                Monitor and manage bookings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/admin/reservations">
                <Button variant="outline" className="w-full justify-start">
                  All Reservations
                </Button>
              </Link>
              <Link href="/admin/reservations?status=pending">
                <Button variant="outline" className="w-full justify-start">
                  Pending Confirmations
                </Button>
              </Link>
              <Link href="/admin/reservations?status=cancelled">
                <Button variant="outline" className="w-full justify-start">
                  Cancelled Bookings
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Reports & Analytics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Analytics & Reports
              </CardTitle>
              <CardDescription>
                View detailed analytics and reports
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/admin/analytics">
                <Button variant="outline" className="w-full justify-start">
                  Platform Analytics
                </Button>
              </Link>
              <Link href="/admin/analytics/revenue">
                <Button variant="outline" className="w-full justify-start">
                  Revenue Reports
                </Button>
              </Link>
              <Link href="/admin/analytics/performance">
                <Button variant="outline" className="w-full justify-start">
                  Performance Metrics
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Alerts & Issues */}
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-900">
              <AlertTriangle className="w-5 h-5" />
              Alerts & Issues
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-amber-800">
            <p>No active alerts or issues at this time.</p>
            <p className="text-xs text-amber-700">
              The platform is running smoothly. All systems operational.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
