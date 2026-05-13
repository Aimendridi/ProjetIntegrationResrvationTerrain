'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, DollarSign, MapPin, Star } from 'lucide-react'

interface Reservation {
  id: string
  terrain_id: string
  start_time: string
  end_time: string
  duration_hours?: number
  price_total: number
  status: string
  notes?: string
  terrains?: {
    name?: string
    location_city?: string
    location_address?: string
  }
}

export default function ReservationDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [reservation, setReservation] = useState<Reservation | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadReservation() {
      const response = await fetch(`/api/reservations/${params.id}`)

      if (response.status === 401) {
        router.push('/auth/login')
        return
      }

      if (response.ok) {
        setReservation(await response.json())
      }

      setLoading(false)
    }

    loadReservation()
  }, [params.id, router])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  if (!reservation) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Reservation not found</CardTitle>
            <CardDescription>This booking may have been removed or belongs to another account.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/reservations">
              <Button>Back to Reservations</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/40 bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/" className="font-bold text-2xl text-primary">
            SmartTerrain
          </Link>
          <Link href="/reservations">
            <Button variant="ghost">Reservations</Button>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">{reservation.terrains?.name || 'Reservation'}</h1>
          <p className="text-muted-foreground">Booking #{reservation.id.slice(0, 8)}</p>
        </div>

        <Card>
          <CardContent className="grid gap-6 pt-6 md:grid-cols-2">
            <div className="flex items-start gap-3">
              <MapPin className="mt-1 h-5 w-5 text-primary" />
              <div>
                <p className="font-medium">Location</p>
                <p className="text-muted-foreground">
                  {reservation.terrains?.location_address || reservation.terrains?.location_city || 'Unknown location'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Calendar className="mt-1 h-5 w-5 text-primary" />
              <div>
                <p className="font-medium">Schedule</p>
                <p className="text-muted-foreground">
                  {new Date(reservation.start_time).toLocaleString()} - {new Date(reservation.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <DollarSign className="mt-1 h-5 w-5 text-primary" />
              <div>
                <p className="font-medium">Total</p>
                <p className="text-muted-foreground">{reservation.price_total.toFixed(2)} DT</p>
              </div>
            </div>
            <div>
              <p className="font-medium">Status</p>
              <p className="capitalize text-muted-foreground">{reservation.status}</p>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`/terrains/${reservation.terrain_id}`}>
            <Button variant="outline">View Terrain</Button>
          </Link>
          {reservation.status === 'completed' && (
            <Link href={`/reservations/${reservation.id}/review`}>
              <Button>
                <Star className="mr-2 h-4 w-4" />
                Leave Review
              </Button>
            </Link>
          )}
        </div>
      </main>
    </div>
  )
}
