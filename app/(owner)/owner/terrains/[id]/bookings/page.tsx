'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, DollarSign } from 'lucide-react'

interface Reservation {
  id: string
  terrain_id: string
  start_time: string
  end_time: string
  price_total: number
  status: string
  terrains?: {
    name?: string
  }
}

export default function OwnerTerrainBookingsPage() {
  const params = useParams()
  const router = useRouter()
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadBookings() {
      const response = await fetch(`/api/owner/terrains/${params.id}/bookings`)

      if (response.status === 401) {
        router.push('/auth/login')
        return
      }

      if (response.ok) {
        setReservations(await response.json())
      }

      setLoading(false)
    }

    loadBookings()
  }, [params.id, router])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/40 bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/owner/dashboard" className="font-bold text-2xl text-primary">
            SmartTerrain Owner
          </Link>
          <Link href={`/owner/terrains/${params.id}`}>
            <Button variant="ghost">Terrain</Button>
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Terrain Bookings</h1>
          <p className="text-muted-foreground">Reservations attached to this terrain.</p>
        </div>

        <div className="grid gap-4">
          {reservations.map((reservation) => (
            <Card key={reservation.id}>
              <CardContent className="flex flex-col gap-4 pt-6 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="font-semibold">{reservation.terrains?.name || 'Terrain booking'}</h2>
                  <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    {new Date(reservation.start_time).toLocaleString()} - {new Date(reservation.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="flex items-center gap-1 font-semibold">
                    <DollarSign className="h-4 w-4" />
                    {reservation.price_total.toFixed(2)} DT
                  </p>
                  <span className="rounded-full bg-muted px-3 py-1 text-sm capitalize">{reservation.status}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {reservations.length === 0 && (
          <Card className="border-dashed">
            <CardHeader className="text-center py-12">
              <CardTitle>No Bookings Yet</CardTitle>
              <CardDescription>This terrain has no reservations.</CardDescription>
            </CardHeader>
          </Card>
        )}
      </main>
    </div>
  )
}
