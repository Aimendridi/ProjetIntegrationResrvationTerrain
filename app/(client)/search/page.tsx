'use client'

import { useEffect, useState, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  MapPin,
  Star,
  Users,
  Zap,
  ChevronDown,
  X,
  ArrowRight,
} from 'lucide-react'

interface Terrain {
  id: string
  name: string
  location_city: string
  location_address: string
  hourly_price: number
  rating: number
  surface_type: string
  amenities: string[]
  image_url?: string
  max_players: number
}

function SearchContent() {
  const searchParams = useSearchParams()
  const [terrains, setTerrains] = useState<Terrain[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    city: searchParams.get('city') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    surface: searchParams.get('surface') || '',
    minRating: searchParams.get('minRating') || '',
    keyword: searchParams.get('keyword') || '',
  })
  const [sortBy, setSortBy] = useState('relevance')
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)

  useEffect(() => {
    async function loadTerrains() {
      try {
        // Build query string
        const params = new URLSearchParams()
        if (filters.city) params.append('city', filters.city)
        if (filters.minPrice) params.append('minPrice', filters.minPrice)
        if (filters.maxPrice) params.append('maxPrice', filters.maxPrice)
        if (filters.surface) params.append('surface', filters.surface)
        if (filters.minRating) params.append('minRating', filters.minRating)
        if (filters.keyword) params.append('keyword', filters.keyword)

        const response = await fetch(`/api/terrains/search?${params.toString()}`)
        if (response.ok) {
          const data = await response.json()

          // Sort results
          let sorted = [...data]
          if (sortBy === 'price-low') {
            sorted.sort((a, b) => a.hourly_price - b.hourly_price)
          } else if (sortBy === 'price-high') {
            sorted.sort((a, b) => b.hourly_price - a.hourly_price)
          } else if (sortBy === 'rating') {
            sorted.sort((a, b) => b.rating - a.rating)
          }

          setTerrains(sorted)
        }
      } catch (error) {
        console.error('Error loading terrains:', error)
      } finally {
        setLoading(false)
      }
    }

    loadTerrains()
  }, [filters, sortBy])

  const handleFilterChange = (field: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const clearFilters = () => {
    setFilters({
      city: '',
      minPrice: '',
      maxPrice: '',
      surface: '',
      minRating: '',
      keyword: '',
    })
  }

  const hasActiveFilters =
    filters.city ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.surface ||
    filters.minRating ||
    filters.keyword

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
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Filters</CardTitle>
                  {hasActiveFilters && (
                    <button
                      onClick={clearFilters}
                      className="text-xs text-primary hover:underline flex items-center gap-1"
                    >
                      <X className="w-3 h-3" />
                      Clear
                    </button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Keyword Search */}
                <div>
                  <label className="text-sm font-medium block mb-2">
                    Search
                  </label>
                  <Input
                    placeholder="Field name..."
                    value={filters.keyword}
                    onChange={(e) =>
                      handleFilterChange('keyword', e.target.value)
                    }
                  />
                </div>

                {/* City Filter */}
                <div>
                  <label className="text-sm font-medium block mb-2">
                    City
                  </label>
                  <Input
                    placeholder="e.g., New York"
                    value={filters.city}
                    onChange={(e) => handleFilterChange('city', e.target.value)}
                  />
                </div>

                {/* Price Range */}
                <div>
                  <label className="text-sm font-medium block mb-2">
                    Price Range (DT/hour)
                  </label>
                  <div className="space-y-2">
                    <Input
                      type="number"
                      placeholder="Min"
                      value={filters.minPrice}
                      onChange={(e) =>
                        handleFilterChange('minPrice', e.target.value)
                      }
                    />
                    <Input
                      type="number"
                      placeholder="Max"
                      value={filters.maxPrice}
                      onChange={(e) =>
                        handleFilterChange('maxPrice', e.target.value)
                      }
                    />
                  </div>
                </div>

                {/* Advanced Filters Toggle */}
                <button
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className="flex items-center gap-2 text-sm text-primary hover:underline"
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      showAdvancedFilters ? 'rotate-180' : ''
                    }`}
                  />
                  Advanced Filters
                </button>

                {/* Advanced Filters */}
                {showAdvancedFilters && (
                  <div className="space-y-4 pt-4 border-t">
                    {/* Surface Type */}
                    <div>
                      <label className="text-sm font-medium block mb-2">
                        Surface Type
                      </label>
                      <select
                        value={filters.surface}
                        onChange={(e) =>
                          handleFilterChange('surface', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm"
                      >
                        <option value="">All Types</option>
                        <option value="grass">Grass</option>
                        <option value="artificial">Artificial</option>
                        <option value="concrete">Concrete</option>
                        <option value="synthetic">Synthetic</option>
                      </select>
                    </div>

                    {/* Minimum Rating */}
                    <div>
                      <label className="text-sm font-medium block mb-2">
                        Minimum Rating
                      </label>
                      <select
                        value={filters.minRating}
                        onChange={(e) =>
                          handleFilterChange('minRating', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm"
                      >
                        <option value="">All Ratings</option>
                        <option value="3">3+ Stars</option>
                        <option value="3.5">3.5+ Stars</option>
                        <option value="4">4+ Stars</option>
                        <option value="4.5">4.5+ Stars</option>
                      </select>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Results Section */}
          <div className="lg:col-span-3">
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold mb-1">Search Results</h1>
                <p className="text-muted-foreground">
                  {loading ? 'Loading...' : `Found ${terrains.length} terrains`}
                </p>
              </div>

              {/* Sort */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 border border-input rounded-md bg-background text-sm"
                >
                  <option value="relevance">Relevance</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>

            {/* Results Grid */}
            {loading ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Loading terrains...</p>
              </div>
            ) : terrains.length > 0 ? (
              <div className="grid gap-6">
                {terrains.map((terrain) => (
                  <Card
                    key={terrain.id}
                    className="hover:border-primary/50 transition-colors overflow-hidden"
                  >
                    <CardContent className="p-0">
                      <div className="flex flex-col md:flex-row">
                        {/* Image */}
                        <div className="md:w-48 h-48 bg-muted flex items-center justify-center flex-shrink-0">
                          {terrain.image_url ? (
                            <img
                              src={terrain.image_url}
                              alt={terrain.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <MapPin className="w-12 h-12 text-muted-foreground" />
                          )}
                        </div>

                        {/* Details */}
                        <div className="flex-1 p-6">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="text-xl font-semibold">
                              {terrain.name}
                            </h3>
                            <div className="flex items-center gap-1 text-sm">
                              <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                              {terrain.rating.toFixed(1)}
                            </div>
                          </div>

                          <p className="text-muted-foreground flex items-center gap-1 mb-4">
                            <MapPin className="w-4 h-4" />
                            {terrain.location_city}
                          </p>

                          <div className="flex flex-wrap gap-3 mb-4">
                            <div className="flex items-center gap-2 text-sm">
                              <Zap className="w-4 h-4 text-primary" />
                              {terrain.surface_type}
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Users className="w-4 h-4 text-primary" />
                              {terrain.max_players} players
                            </div>
                          </div>

                          {/* Amenities */}
                          {terrain.amenities && terrain.amenities.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                              {terrain.amenities.slice(0, 3).map((amenity) => (
                                <span
                                  key={amenity}
                                  className="inline-block px-2 py-1 bg-muted rounded-full text-xs text-muted-foreground"
                                >
                                  {amenity}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="flex items-center justify-between">
                            <div className="text-2xl font-bold">
                              {terrain.hourly_price} DT
                              <span className="text-base text-muted-foreground">
                                /hour
                              </span>
                            </div>
                            <Link href={`/terrains/${terrain.id}`}>
                              <Button>
                                View Details
                                <ArrowRight className="w-4 h-4 ml-2" />
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardHeader className="text-center py-12">
                  <CardTitle>No Terrains Found</CardTitle>
                  <CardDescription className="mt-2">
                    Try adjusting your search filters to find available fields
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

export default function SearchPage() {
  return (
    <Suspense fallback={<div>Loading search...</div>}>
      <SearchContent />
    </Suspense>
  )
}
