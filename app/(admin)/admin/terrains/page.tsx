'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { MapPin, Star, AlertCircle, Check, Clock } from 'lucide-react'

interface Terrain {
  id: string
  name: string
  location_city: string
  location_address?: string
  price_per_hour: number
  rating: number
  status?: 'approved' | 'pending' | 'rejected' | 'flagged'
  owner_id: string
  created_at: string
  users?: {
    first_name?: string
    last_name?: string
  }
}

const STATUS_COLORS = {
  approved: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  rejected: 'bg-red-100 text-red-800',
  flagged: 'bg-orange-100 text-orange-800',
}

const STATUS_ICONS = {
  approved: Check,
  pending: Clock,
  rejected: AlertCircle,
  flagged: AlertCircle,
}

function AdminTerrainsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const statusFilter = searchParams.get('status') as
    | 'approved'
    | 'pending'
    | 'rejected'
    | 'flagged'
    | null

  const [terrains, setTerrains] = useState<Terrain[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    async function loadTerrains() {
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

        const response = await fetch('/api/admin/terrains')
        if (response.ok) {
          const data = await response.json()
          setTerrains(data)
        }
      } catch (error) {
        console.error('Error loading terrains:', error)
      } finally {
        setLoading(false)
      }
    }

    loadTerrains()
  }, [router])

  const filteredTerrains = terrains.filter((terrain) => {
    const terrainStatus = terrain.status || 'approved'
    const matchesStatus = !statusFilter || terrainStatus === statusFilter
    const matchesSearch =
      search === '' ||
      terrain.name.toLowerCase().includes(search.toLowerCase()) ||
      terrain.location_city.toLowerCase().includes(search.toLowerCase())
    return matchesStatus && matchesSearch
  })

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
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
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Terrain Management</h1>
          <p className="text-muted-foreground">
            Review and manage field listings
          </p>
        </div>

        {/* Search & Filter */}
        <div className="space-y-4 mb-8">
          <div>
            <label className="text-sm font-medium block mb-2">Search Terrains</label>
            <Input
              placeholder="Search by name or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant={!statusFilter ? 'default' : 'outline'}
              onClick={() => router.push('/admin/terrains')}
            >
              All ({terrains.length})
            </Button>
            <Button
              variant={statusFilter === 'approved' ? 'default' : 'outline'}
              onClick={() => router.push('/admin/terrains?status=approved')}
            >
              Approved ({terrains.filter((t) => (t.status || 'approved') === 'approved').length})
            </Button>
            <Button
              variant={statusFilter === 'pending' ? 'default' : 'outline'}
              onClick={() => router.push('/admin/terrains?status=pending')}
            >
              Pending ({terrains.filter((t) => t.status === 'pending').length})
            </Button>
            <Button
              variant={statusFilter === 'flagged' ? 'default' : 'outline'}
              onClick={() => router.push('/admin/terrains?status=flagged')}
            >
              Flagged ({terrains.filter((t) => t.status === 'flagged').length})
            </Button>
          </div>
        </div>

        {/* Terrains List */}
        {filteredTerrains.length > 0 ? (
          <div className="space-y-3">
            {filteredTerrains.map((terrain) => {
              const terrainStatus = terrain.status || 'approved'
              const IconComponent = STATUS_ICONS[terrainStatus]
              const colorClass = STATUS_COLORS[terrainStatus]
              const ownerName = terrain.users?.first_name
                ? `${terrain.users.first_name} ${terrain.users.last_name || ''}`
                : 'Unknown Owner'

              return (
                <Card
                  key={terrain.id}
                  className={`hover:border-primary/50 transition-colors ${
                    terrainStatus === 'flagged' ? 'border-orange-300' : ''
                  }`}
                >
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{terrain.name}</h3>
                        <div className="flex flex-col gap-2 mt-2 text-sm text-muted-foreground">
                          <p className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {terrain.location_address ? `${terrain.location_address}, ` : ''}
                            {terrain.location_city}
                          </p>
                          <p>Owner: {ownerName}</p>
                          <p>Price: {terrain.price_per_hour} DT/hour</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="flex items-center gap-1 mb-2">
                            <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                            <span className="font-semibold">
                              {terrain.rating.toFixed(1)}
                            </span>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${colorClass}`}
                          >
                            <IconComponent className="w-3 h-3" />
                            {terrainStatus.charAt(0).toUpperCase() +
                              terrainStatus.slice(1)}
                          </span>
                        </div>

                        <Link href={`/terrains/${terrain.id}`}>
                          <Button variant="outline" size="sm">
                            View
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardHeader className="text-center py-12">
              <CardTitle>No Terrains Found</CardTitle>
              <CardDescription className="mt-2">
                {search
                  ? 'No terrains match your search criteria'
                  : 'No terrains in this category'}
              </CardDescription>
            </CardHeader>
          </Card>
        )}
      </main>
    </div>
  )
}

export default function AdminTerrainsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <AdminTerrainsContent />
    </Suspense>
  )
}
