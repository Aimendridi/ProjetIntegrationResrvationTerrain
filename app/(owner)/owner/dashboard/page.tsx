'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { clearStoredAuth, logout } from '@/lib/auth'
import { Plus, MapPin, DollarSign, LogOut, Eye } from 'lucide-react'

interface Terrain {
  id: string
  name: string
  location_city: string
  price_per_hour: number
  rating: number
  total_reviews: number
  is_active: boolean
  created_at: string
}

export default function OwnerDashboard() {
  const router = useRouter()
  const [userEmail, setUserEmail] = useState('')
  const [terrains, setTerrains] = useState<Terrain[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const authResponse = await fetch('/api/auth/user-info')

        if (!authResponse.ok) {
          router.push('/auth/login')
          return
        }

        const currentUser = await authResponse.json()
        if (currentUser.role !== 'owner' && currentUser.role !== 'admin') {
          router.push('/auth/login')
          return
        }

        setUserEmail(currentUser.email)

        // Fetch owner's terrains
        const response = await fetch('/api/owner/terrains')
        if (response.ok) {
          const data = await response.json()
          setTerrains(data)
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

  const totalEarnings = terrains.reduce((sum, t) => {
    // This would be calculated from actual bookings in a real app
    return sum
  }, 0)

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/" className="font-bold text-2xl text-primary">
            SmartTerrain
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/owner/dashboard">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcome Section */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">
              Welcome back, {userEmail || 'Owner'}!
            </h1>
            <p className="text-muted-foreground">
              Manage your sports terrains and bookings
            </p>
          </div>
          <Link href="/owner/terrains/new">
            <Button size="lg">
              <Plus className="w-4 h-4 mr-2" />
              List New Terrain
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Active Terrains
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {terrains.filter(t => t.is_active).length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Listed and earning
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Terrains
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{terrains.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                All your fields
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Average Rating
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {terrains.length > 0
                  ? (terrains.reduce((sum, t) => sum + t.rating, 0) / terrains.length).toFixed(1)
                  : '0.0'}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Across all terrains
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Terrains List */}
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold mb-4">Your Terrains</h2>
            {terrains.length > 0 ? (
              <div className="grid gap-4">
                {terrains.map((terrain) => (
                  <Card key={terrain.id} className="hover:border-primary/50 transition-colors">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">{terrain.name}</CardTitle>
                          <CardDescription className="flex items-center gap-2 mt-1">
                            <MapPin className="w-4 h-4" />
                            {terrain.location_city}
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                          {terrain.is_active ? (
                            <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                              Active
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-gray-100 text-gray-800 text-sm rounded-full">
                              Inactive
                            </span>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-3 gap-4">
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Price/Hour</p>
                            <p className="font-medium">{terrain.price_per_hour} DT</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Eye className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Rating</p>
                            <p className="font-medium">{terrain.rating.toFixed(1)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div>
                            <p className="text-sm text-muted-foreground">Reviews</p>
                            <p className="font-medium">{terrain.total_reviews}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/owner/terrains/${terrain.id}`} className="flex-1">
                          <Button variant="outline" className="w-full">
                            Edit
                          </Button>
                        </Link>
                        <Link href={`/owner/terrains/${terrain.id}/bookings`} className="flex-1">
                          <Button variant="outline" className="w-full">
                            Bookings
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardHeader className="text-center py-12">
                  <CardTitle>No Terrains Listed</CardTitle>
                  <CardDescription className="mt-2">
                    Start earning by listing your first sports terrain
                  </CardDescription>
                </CardHeader>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
