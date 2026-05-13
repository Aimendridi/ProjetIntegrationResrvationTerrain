'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { MapPin, Calendar, DollarSign, LogOut, Bell } from 'lucide-react'
import { logout, clearStoredAuth } from '@/lib/auth'

interface Reservation {
  id: string
  terrain_id: string
  start_time: string
  end_time: string
  price_total: number
  status: string
  terrains?: {
    name: string
    location_city: string
  }
}

export default function ClientDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [userEmail, setUserEmail] = useState<string>('')
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        // Check for authenticated user
        const storedEmail = localStorage.getItem('user_email')
        const storedRole = localStorage.getItem('user_role')

        if (!storedEmail || storedRole !== 'client') {
          router.push('/auth/login')
          return
        }

        setUserEmail(storedEmail)
        setUser({ email: storedEmail })

        // Fetch reservations from the API
        const response = await fetch('/api/reservations')
        if (response.ok) {
          const data = await response.json()
          setReservations(data)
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

  const upcomingReservations = reservations.filter(
    (r) => new Date(r.start_time) > new Date() && r.status !== 'cancelled'
  )

  const totalSpent = reservations.reduce((sum, r) => sum + r.price_total, 0)

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/" className="font-bold text-2xl text-primary">
            SmartTerrain
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/terrains">
              <Button variant="ghost">Browse Terrains</Button>
            </Link>
            <Link href="/notifications">
              <Button variant="ghost" size="icon">
                <Bell className="w-4 h-4" />
              </Button>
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
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">
            Welcome back, {user?.user_metadata?.first_name || 'Player'}!
          </h1>
          <p className="text-muted-foreground">
            Manage your bookings and discover new sports terrains
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Upcoming Bookings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{upcomingReservations.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {upcomingReservations.length > 0
                  ? 'Your next game awaits'
                  : 'Book your next game'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Spent
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalSpent.toFixed(2)} DT</div>
              <p className="text-xs text-muted-foreground mt-1">
                Across all your bookings
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Bookings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{reservations.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                All-time reservations
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Reservations */}
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold mb-4">Upcoming Bookings</h2>
            {upcomingReservations.length > 0 ? (
              <div className="grid gap-4">
                {upcomingReservations.map((reservation) => (
                  <Card key={reservation.id} className="hover:border-primary/50 transition-colors">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">
                            {reservation.terrains?.name || 'Terrain'}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-2 mt-1">
                            <MapPin className="w-4 h-4" />
                            {reservation.terrains?.location_city}
                          </CardDescription>
                        </div>
                        <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                          {reservation.status}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">When</p>
                            <p className="font-medium">
                              {new Date(reservation.start_time).toLocaleDateString()} at{' '}
                              {new Date(reservation.start_time).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Cost</p>
                            <p className="font-medium">{reservation.price_total.toFixed(2)} DT</p>
                          </div>
                        </div>
                      </div>
                      <Link href={`/reservations/${reservation.id}`}>
                        <Button variant="outline" className="w-full">
                          View Details
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardHeader className="text-center py-12">
                  <CardTitle>No Upcoming Bookings</CardTitle>
                  <CardDescription className="mt-2">
                    Book your first sports terrain and start playing
                  </CardDescription>
                </CardHeader>
              </Card>
            )}
          </div>

          {reservations.length > upcomingReservations.length && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Past Bookings</h2>
              <Link href="/reservations">
                <Button variant="outline" className="w-full">
                  View All Reservations
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* CTA Section */}
        <div className="mt-12 bg-primary/5 rounded-lg p-8 text-center border border-primary/20">
          <h3 className="text-2xl font-bold mb-2">Ready to Book?</h3>
          <p className="text-muted-foreground mb-6">
            Discover amazing sports terrains near you and make your reservation
          </p>
          <Link href="/terrains">
            <Button>Browse Terrains</Button>
          </Link>
        </div>
      </main>
    </div>
  )
}
