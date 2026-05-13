'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { MapPin, Star, DollarSign, Users, Map } from 'lucide-react'

interface Terrain {
  id: string
  name: string
  description: string
  location_city: string
  location_state: string
  price_per_hour: number
  price_per_day?: number
  rating: number
  total_reviews: number
  sport_types: string[]
  amenities: string[]
  capacity: number
}

const SPORTS = ['Football', 'Basketball', 'Tennis', 'Baseball', 'Volleyball', 'Cricket', 'Badminton']

export default function TerrainsPage() {
  const router = useRouter()
  const [terrains, setTerrains] = useState<Terrain[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedSport, setSelectedSport] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  const fetchTerrains = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('city', search)
      if (selectedSport) params.append('sport', selectedSport)
      if (minPrice) params.append('minPrice', minPrice)
      if (maxPrice) params.append('maxPrice', maxPrice)

      const response = await fetch(`/api/terrains?${params}`)
      if (response.ok) {
        const data = await response.json()
        setTerrains(data)
      }
    } catch (error) {
      console.error('Error fetching terrains:', error)
    } finally {
      setLoading(false)
    }
  }, [search, selectedSport, minPrice, maxPrice])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTerrains()
    }, 500)

    return () => clearTimeout(timer)
  }, [search, selectedSport, minPrice, maxPrice, fetchTerrains])

  useEffect(() => {
    fetchTerrains()
  }, [])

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
        <div className="mb-12 flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-4">Discover Sports Terrains</h1>
            <p className="text-muted-foreground text-lg">
              Find and book the perfect field for your next game
            </p>
          </div>
          <Link href="/map">
            <Button>
              <Map className="w-4 h-4 mr-2" />
              View Map
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-muted/30 rounded-lg p-6 mb-8 border border-border/50">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">City</label>
              <Input
                placeholder="Search by city..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Sport Type</label>
              <select
                value={selectedSport}
                onChange={(e) => setSelectedSport(e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm"
              >
                <option value="">All Sports</option>
                {SPORTS.map((sport) => (
                  <option key={sport} value={sport}>
                    {sport}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Min Price/Hour</label>
              <Input
                type="number"
                placeholder="0 DT"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Max Price/Hour</label>
              <Input
                type="number"
                placeholder="100 DT"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">Loading terrains...</p>
          </div>
        ) : terrains.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {terrains.map((terrain) => (
              <Card
                key={terrain.id}
                className="hover:border-primary/50 transition-colors overflow-hidden flex flex-col"
              >
                <div className="h-40 bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                  <MapPin className="w-12 h-12 text-primary/30" />
                </div>

                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{terrain.name}</CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1">
                        <MapPin className="w-4 h-4" />
                        {terrain.location_city}
                        {terrain.location_state && `, ${terrain.location_state}`}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 space-y-4">
                  {terrain.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {terrain.description}
                    </p>
                  )}

                  {/* Sports & Amenities */}
                  {terrain.sport_types.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">
                        Sports
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {terrain.sport_types.slice(0, 3).map((sport) => (
                          <span
                            key={sport}
                            className="text-xs bg-primary/10 text-primary px-2 py-1 rounded"
                          >
                            {sport}
                          </span>
                        ))}
                        {terrain.sport_types.length > 3 && (
                          <span className="text-xs text-muted-foreground px-2 py-1">
                            +{terrain.sport_types.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Hour</p>
                        <p className="font-medium">{terrain.price_per_hour} DT</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <div>
                        <p className="text-xs text-muted-foreground">Rating</p>
                        <p className="font-medium">{terrain.rating.toFixed(1)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Reviews</p>
                        <p className="font-medium">{terrain.total_reviews}</p>
                      </div>
                    </div>
                  </div>

                  {/* CTA */}
                  <Link href={`/terrains/${terrain.id}`} className="block">
                    <Button className="w-full">View Details</Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No terrains found matching your criteria</p>
            <Button variant="outline" onClick={() => {
              setSearch('')
              setSelectedSport('')
              setMinPrice('')
              setMaxPrice('')
            }}>
              Clear Filters
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}
