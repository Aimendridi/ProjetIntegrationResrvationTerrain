'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

interface Terrain {
  id: string
  name: string
  description?: string
  location_city: string
  location_address?: string
  price_per_hour: number
  capacity?: number
  is_active: boolean
}

export default function OwnerTerrainEditPage() {
  const params = useParams()
  const router = useRouter()
  const [terrain, setTerrain] = useState<Terrain | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadTerrain() {
      const response = await fetch('/api/owner/terrains')

      if (response.status === 401) {
        router.push('/auth/login')
        return
      }

      if (response.ok) {
        const terrains = await response.json() as Terrain[]
        setTerrain(terrains.find((item) => item.id === params.id) || null)
      }

      setLoading(false)
    }

    loadTerrain()
  }, [params.id, router])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  if (!terrain) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Terrain not found</CardTitle>
            <CardDescription>This terrain is not attached to your owner account.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/owner/dashboard">
              <Button>Back to Dashboard</Button>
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
          <Link href="/owner/dashboard" className="font-bold text-2xl text-primary">
            SmartTerrain Owner
          </Link>
          <Link href={`/owner/terrains/${terrain.id}/bookings`}>
            <Button variant="ghost">Bookings</Button>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Edit Terrain</h1>
          <p className="text-muted-foreground">Review this listing and keep its details ready for updates.</p>
        </div>

        <Card>
          <CardContent className="grid gap-5 pt-6">
            <div>
              <label className="mb-2 block text-sm font-medium">Name</label>
              <Input value={terrain.name} readOnly />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">City</label>
              <Input value={terrain.location_city} readOnly />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">Address</label>
              <Input value={terrain.location_address || ''} readOnly />
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">Price Per Hour</label>
                <Input value={`${terrain.price_per_hour} DT`} readOnly />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">Capacity</label>
                <Input value={terrain.capacity || 0} readOnly />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Full editing can be wired to `PUT /api/terrains/[id]`; this page keeps the dashboard link active and shows the current listing.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
