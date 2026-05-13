'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, DollarSign, MapPin, User } from 'lucide-react'

interface Reservation {
  id: string
  start_time: string
  end_time: string
  price_total: number
  status: string
  terrains?: {
    name?: string
    location_city?: string
  }
  users?: {
    first_name?: string
    last_name?: string
    email?: string
  }
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

function AdminReservationsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const statusFilter = searchParams.get('status')
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadReservations() {
      try {
        const authResponse = await fetch('/api/auth/user-info')

        if (!authResponse.ok) {
          router.push('/auth/login')
          return
        }

        const currentUser = await authResponse.json()
        if (currentUser.role !== 'admin') {
          router.push('/auth/login')
          return
        }

        const response = await fetch('/api/admin/reservations')
        if (response.ok) {
          setReservations(await response.json())
        }
      } finally {
        setLoading(false)
      }
    }

    loadReservations()
  }, [router])

  const filteredReservations = statusFilter
    ? reservations.filter((reservation) => reservation.status === statusFilter)
    : reservations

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
          <h1 className="text-4xl font-bold mb-2">Reservation Management</h1>
          <p className="text-muted-foreground">Monitor bookings across the platform</p>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((status) => {
            const href = status === 'all' ? '/admin/reservations' : `/admin/reservations?status=${status}`
            const isActive = status === 'all' ? !statusFilter : statusFilter === status
            const count = status === 'all'
              ? reservations.length
              : reservations.filter((reservation) => reservation.status === status).length

            return (
              <Link key={status} href={href}>
                <Button variant={isActive ? 'default' : 'outline'}>
                  {status.charAt(0).toUpperCase() + status.slice(1)} ({count})
                </Button>
              </Link>
            )
          })}
        </div>

        <div className="grid gap-4">
          {filteredReservations.map((reservation) => {
            const colorClass = STATUS_COLORS[reservation.status] || 'bg-gray-100 text-gray-800'
            const clientName = reservation.users?.first_name
              ? `${reservation.users.first_name} ${reservation.users.last_name || ''}`
              : reservation.users?.email || 'Unknown client'

            return (
              <Card key={reservation.id}>
                <CardContent className="pt-6">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                      <h2 className="text-lg font-semibold">{reservation.terrains?.name || 'Terrain'}</h2>
                      <div className="mt-2 grid gap-2 text-sm text-muted-foreground">
                        <p className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          {clientName}
                        </p>
                        <p className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          {reservation.terrains?.location_city || 'Unknown city'}
                        </p>
                        <p className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          {new Date(reservation.start_time).toLocaleString()} - {new Date(reservation.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 md:text-right">
                      <div>
                        <p className="flex items-center gap-1 font-semibold md:justify-end">
                          <DollarSign className="h-4 w-4" />
                          {reservation.price_total.toFixed(2)} DT
                        </p>
                        <span className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-medium ${colorClass}`}>
                          {reservation.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {filteredReservations.length === 0 && (
          <Card className="border-dashed">
            <CardHeader className="text-center py-12">
              <CardTitle>No Reservations Found</CardTitle>
              <CardDescription>No reservations match this filter.</CardDescription>
            </CardHeader>
          </Card>
        )}
      </main>
    </div>
  )
}

export default function AdminReservationsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <AdminReservationsContent />
    </Suspense>
  )
}
