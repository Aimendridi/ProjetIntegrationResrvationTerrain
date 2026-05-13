'use client'

import { useEffect, useState, Suspense } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { MapPin, Star, DollarSign } from 'lucide-react'
import dynamic from 'next/dynamic'

interface Terrain {
  id: string
  name: string
  location_city: string
  latitude?: number
  longitude?: number
  hourly_price: number
  rating: number
}

// Dynamically import the map component to avoid SSR issues
const MapComponent = dynamic(
  () => import('@/components/terrain-map'),
  {
    ssr: false,
    loading: () => <div className="w-full h-screen flex items-center justify-center">Loading map...</div>,
  }
)

function MapContent() {
  const [terrains, setTerrains] = useState<Terrain[]>([])
  const [selectedTerrain, setSelectedTerrain] = useState<Terrain | null>(null)
  const [loading, setLoading] = useState(true)
  const [city, setCity] = useState('')

  useEffect(() => {
    async function loadTerrains() {
      try {
        const params = new URLSearchParams()
        if (city) params.append('city', city)

        const response = await fetch(`/api/terrains/search?${params.toString()}`)
        if (response.ok) {
          const data = await response.json()
          setTerrains(data)
          if (data.length > 0) {
            setSelectedTerrain(data[0])
          }
        }
      } catch (error) {
        console.error('Error loading terrains:', error)
      } finally {
        setLoading(false)
      }
    }

    loadTerrains()
  }, [city])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/" className="font-bold text-2xl text-primary">
            SmartTerrain
          </Link>
          <Link href="/dashboard">
            <Button variant="ghost">Dashboard</Button>
          </Link>
        </div>
      </header>

      <div className="flex h-[calc(100vh-64px)]">
        {/* Sidebar */}
        <div className="w-96 border-r border-border/40 bg-background overflow-y-auto flex flex-col">
          <div className="p-4 border-b border-border/40">
            <h1 className="text-2xl font-bold mb-4">Find Terrains</h1>
            <input
              type="text"
              placeholder="Search by city..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm"
            />
          </div>

          {/* Terrains List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-4 text-center text-muted-foreground">
                Loading terrains...
              </div>
            ) : terrains.length > 0 ? (
              <div className="space-y-2 p-4">
                {terrains.map((terrain) => (
                  <Card
                    key={terrain.id}
                    className={`cursor-pointer transition-all ${
                      selectedTerrain?.id === terrain.id
                        ? 'ring-2 ring-primary'
                        : 'hover:border-primary/50'
                    }`}
                    onClick={() => setSelectedTerrain(terrain)}
                  >
                    <CardContent className="pt-4">
                      <h3 className="font-semibold text-sm mb-2">
                        {terrain.name}
                      </h3>
                      <div className="space-y-1 text-xs text-muted-foreground">
                        <p className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {terrain.location_city}
                        </p>
                        <p className="flex items-center gap-1">
                          <DollarSign className="w-3 h-3" />
                          {terrain.hourly_price} DT/hour
                        </p>
                        <p className="flex items-center gap-1">
                          <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                          {terrain.rating.toFixed(1)}
                        </p>
                      </div>
                      <Link
                        href={`/terrains/${terrain.id}`}
                        className="mt-3 block"
                      >
                        <Button size="sm" variant="outline" className="w-full">
                          View Details
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-muted-foreground">
                No terrains found. Try another city.
              </div>
            )}
          </div>
        </div>

        {/* Map */}
        <div className="flex-1">
          {terrains.length > 0 ? (
            <MapComponent terrains={terrains} selectedTerrain={selectedTerrain} />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              {loading ? 'Loading map...' : 'No terrains to display'}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function MapPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <MapContent />
    </Suspense>
  )
}
