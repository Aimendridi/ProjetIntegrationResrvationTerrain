'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { MapPin, Calendar, DollarSign, Star, ArrowRight } from 'lucide-react'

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

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default function ReservationsPage() {
  const router = useRouter()
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('all')

  useEffect(() => {
    async function loadReservations() {
      try {
        const authResponse = await fetch('/api/auth/user-info')

        if (!authResponse.ok) {
          router.push('/auth/login')
          return
        }

        const response = await fetch('/api/reservations')
        if (response.ok) {
          const data = await response.json()
          setReservations(data)
        }
      } catch (error) {
        console.error('Error loading reservations:', error)
      } finally {
        setLoading(false)
      }
    }

    loadReservations()
  }, [router])

  const now = new Date()
  const upcomingReservations = reservations.filter(
    (r) => new Date(r.start_time) > now && r.status !== 'cancelled'
  )
  const pastReservations = reservations.filter(
    (r) => new Date(r.start_time) <= now || r.status === 'cancelled'
  )

  const filteredReservations =
    filter === 'upcoming'
      ? upcomingReservations
      : filter === 'past'
        ? pastReservations
        : reservations

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/" className="font-bold text-2xl text-primary">
            SmartTerrain
          </Link>
          <Link href="/dashboard">
            <Button variant="ghost">Dashboard</Button>
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Your Reservations</h1>
          <p className="text-muted-foreground">
            View all your bookings and manage reservations
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            onClick={() => setFilter('all')}
          >
            All ({reservations.length})
          </Button>
          <Button
            variant={filter === 'upcoming' ? 'default' : 'outline'}
            onClick={() => setFilter('upcoming')}
          >
            Upcoming ({upcomingReservations.length})
          </Button>
          <Button
            variant={filter === 'past' ? 'default' : 'outline'}
            onClick={() => setFilter('past')}
          >
            Past ({pastReservations.length})
          </Button>
        </div>

        {/* Reservations Grid */}
        {filteredReservations.length > 0 ? (
          <div className="grid gap-4">
            {filteredReservations.map((reservation) => {
              const startDate = new Date(reservation.start_time)
              const isPast = startDate <= now
              const colorClass = STATUS_COLORS[reservation.status] || 'bg-gray-100 text-gray-800'

              return (
                <Card
                  key={reservation.id}
                  className="hover:border-primary/50 transition-colors"
                >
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
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${colorClass}`}
                      >
                        {reservation.status.charAt(0).toUpperCase() +
                          reservation.status.slice(1)}
                      </span>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Date</p>
                          <p className="font-medium">
                            {startDate.toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Time</p>
                          <p className="font-medium">
                            {startDate.toLocaleTimeString([], {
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
                          <p className="font-medium">
                            {reservation.price_total.toFixed(2)} DT
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm text-muted-foreground">Duration</p>
                        <p className="font-medium">
                          {Math.round(
                            (new Date(reservation.end_time).getTime() -
                              new Date(reservation.start_time).getTime()) /
                              (1000 * 60 * 60)
                          )}{' '}
                          hours
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Link href={`/terrains/${reservation.terrain_id}`}>
                        <Button variant="outline" className="flex-1">
                          View Terrain
                        </Button>
                      </Link>
                      {isPast && reservation.status === 'completed' && (
                        <Link href={`/reservations/${reservation.id}/review`}>
                          <Button className="flex-1">
                            <Star className="w-4 h-4 mr-2" />
                            Leave Review
                          </Button>
                        </Link>
                      )}
                      <Link href={`/reservations/${reservation.id}`}>
                        <Button variant="outline" size="icon">
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardHeader className="text-center py-12">
              <CardTitle>No Reservations</CardTitle>
              <CardDescription className="mt-2">
                {filter === 'upcoming'
                  ? 'You have no upcoming reservations'
                  : filter === 'past'
                    ? 'You have no past reservations'
                    : 'You have no reservations yet'}
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {/* CTA */}
        {reservations.length === 0 && (
          <div className="mt-12 text-center">
            <Link href="/terrains">
              <Button size="lg">
                Browse and Book Terrains
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        )}
      </main>
    </div>
  )
}
