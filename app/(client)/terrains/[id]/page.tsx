'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { MapPin, Star, DollarSign, Users, Award, Clock } from 'lucide-react'

interface Terrain {
  id: string
  name: string
  description: string
  location_city: string
  location_state: string
  location_country: string
  latitude?: number
  longitude?: number
  sport_types: string[]
  amenities: string[]
  price_per_hour: number
  price_per_day?: number
  capacity: number
  rating: number
  total_reviews: number
  image_urls: string[]
}

interface Review {
  id: string
  rating: number
  title: string
  content: string
  created_at: string
  users?: {
    first_name: string
    last_name: string
    avatar_url: string
  }
}

export default function TerrainDetailPage() {
  const params = useParams()
  const router = useRouter()
  const terrainId = params.id as string

  const [terrain, setTerrain] = useState<Terrain | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [bookingDate, setBookingDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [isBooking, setIsBooking] = useState(false)

  useEffect(() => {
    const fetchTerrain = async () => {
      try {
        const response = await fetch(`/api/terrains/${terrainId}`)
        if (response.ok) {
          const data = await response.json()
          setTerrain(data)

          // Fetch reviews
          const reviewsResponse = await fetch(`/api/terrains/${terrainId}/reviews`)
          if (reviewsResponse.ok) {
            const reviewsData = await reviewsResponse.json()
            setReviews(reviewsData)
          }
        }
      } catch (error) {
        console.error('Error fetching terrain:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchTerrain()
  }, [terrainId])

  const handleBooking = async () => {
    if (!bookingDate || !startTime || !endTime) {
      alert('Please fill in all fields')
      return
    }

    try {
      const authResponse = await fetch('/api/auth/user-info')

      if (!authResponse.ok) {
        router.push('/auth/login')
        return
      }

      setIsBooking(true)

      const startDateTime = new Date(`${bookingDate}T${startTime}`)
      const endDateTime = new Date(`${bookingDate}T${endTime}`)
      const durationHours = (endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60 * 60)

      if (durationHours <= 0) {
        alert('End time must be after start time')
        return
      }

      const priceTotal = durationHours * terrain!.price_per_hour

      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          terrain_id: terrainId,
          start_time: startDateTime.toISOString(),
          end_time: endDateTime.toISOString(),
          price_total: priceTotal,
        }),
      })

      if (response.ok) {
        alert('Booking confirmed! Check your dashboard for details.')
        router.push('/dashboard')
      } else {
        alert('Failed to create booking')
      }
    } catch (error) {
      console.error('Error booking terrain:', error)
      alert('Error creating booking')
    } finally {
      setIsBooking(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    )
  }

  if (!terrain) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Terrain not found</p>
          <Link href="/terrains">
            <Button>Back to Terrains</Button>
          </Link>
        </div>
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
          <Link href="/terrains">
            <Button variant="ghost">Back to Terrains</Button>
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header */}
            <div>
              <div className="h-80 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg border border-border flex items-center justify-center mb-6">
                <MapPin className="w-20 h-20 text-primary/20" />
              </div>

              <h1 className="text-4xl font-bold mb-4">{terrain.name}</h1>

              <div className="flex items-center gap-6 mb-6">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-muted-foreground" />
                  <span className="text-lg">
                    {terrain.location_city}
                    {terrain.location_state && `, ${terrain.location_state}`}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  <span className="text-lg font-medium">{terrain.rating.toFixed(1)}</span>
                  <span className="text-muted-foreground">({terrain.total_reviews} reviews)</span>
                </div>
              </div>

              {terrain.description && (
                <p className="text-lg text-muted-foreground">{terrain.description}</p>
              )}
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <DollarSign className="w-6 h-6 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Per Hour</p>
                      <p className="font-bold text-lg">{terrain.price_per_hour} DT</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <Users className="w-6 h-6 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Capacity</p>
                      <p className="font-bold text-lg">{terrain.capacity} people</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {terrain.price_per_day && (
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <Clock className="w-6 h-6 text-primary" />
                      <div>
                        <p className="text-sm text-muted-foreground">Full Day</p>
                        <p className="font-bold text-lg">{terrain.price_per_day} DT</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sports & Amenities */}
            <div className="space-y-6">
              {terrain.sport_types.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <Award className="w-5 h-5 text-primary" />
                    Sports Available
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {terrain.sport_types.map((sport) => (
                      <span
                        key={sport}
                        className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium"
                      >
                        {sport}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {terrain.amenities.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">Amenities</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {terrain.amenities.map((amenity) => (
                      <div key={amenity} className="flex items-center gap-2 text-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        {amenity}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Reviews */}
            {reviews.length > 0 && (
              <div>
                <h3 className="text-2xl font-semibold mb-6">Reviews</h3>
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <Card key={review.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg">{review.title}</CardTitle>
                            <div className="flex items-center gap-1 mt-2">
                              {[...Array(review.rating)].map((_, i) => (
                                <Star
                                  key={i}
                                  className="w-4 h-4 fill-yellow-500 text-yellow-500"
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground mb-2">{review.content}</p>
                        <p className="text-sm text-muted-foreground">
                          {review.users?.first_name} {review.users?.last_name} •{' '}
                          {new Date(review.created_at).toLocaleDateString()}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar - Booking */}
          <div>
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Book Now</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium block mb-2">Date</label>
                  <Input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium block mb-2">Start Time</label>
                    <Input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium block mb-2">End Time</label>
                    <Input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                    />
                  </div>
                </div>

                {bookingDate && startTime && endTime && (
                  <div className="bg-muted p-3 rounded-lg">
                    <p className="text-sm text-muted-foreground">Estimated Cost</p>
                    <p className="text-2xl font-bold">
                      {(
                        ((new Date(`${bookingDate}T${endTime}`).getTime() -
                          new Date(`${bookingDate}T${startTime}`).getTime()) /
                          (1000 * 60 * 60)) *
                        terrain.price_per_hour
                      ).toFixed(2)} DT
                    </p>
                  </div>
                )}

                <Button
                  onClick={handleBooking}
                  disabled={isBooking}
                  className="w-full"
                  size="lg"
                >
                  {isBooking ? 'Booking...' : 'Book Now'}
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  You'll be charged {terrain.price_per_hour} DT per hour
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
