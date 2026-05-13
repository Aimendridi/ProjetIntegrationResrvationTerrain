'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ArrowLeft } from 'lucide-react'

const SPORTS = ['Football', 'Basketball', 'Tennis', 'Baseball', 'Volleyball', 'Cricket', 'Badminton']
const AMENITIES = [
  'Parking',
  'Lighting',
  'Water Facilities',
  'Locker Rooms',
  'First Aid',
  'Seating Area',
  'Restrooms',
  'Equipment Rental',
]

export default function NewTerrainPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [selectedSports, setSelectedSports] = useState<string[]>([])
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([])

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location_city: '',
    location_state: '',
    price_per_hour: '',
    price_per_day: '',
    capacity: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const authResponse = await fetch('/api/auth/user-info')

      if (!authResponse.ok) {
        router.push('/auth/login')
        return
      }

      const currentUser = await authResponse.json()
      if (currentUser.role !== 'owner' && currentUser.role !== 'admin') {
        router.push('/auth/login')
        return
      }

      const response = await fetch('/api/terrains', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          price_per_hour: parseFloat(formData.price_per_hour),
          price_per_day: formData.price_per_day ? parseFloat(formData.price_per_day) : null,
          capacity: parseInt(formData.capacity),
          sport_types: selectedSports,
          amenities: selectedAmenities,
          is_active: true,
        }),
      })

      if (response.ok) {
        alert('Terrain listed successfully!')
        router.push('/owner/dashboard')
      } else {
        alert('Failed to list terrain')
      }
    } catch (error) {
      console.error('Error listing terrain:', error)
      alert('Error listing terrain')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center h-16">
          <Link href="/owner/dashboard" className="flex items-center gap-2 text-primary hover:text-primary/80">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">List Your Sports Terrain</CardTitle>
            <CardDescription>
              Fill in the details about your sports field to start earning from bookings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Basic Information */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium block mb-2">Terrain Name *</label>
                    <Input
                      required
                      placeholder="e.g., Central Park Football Field"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium block mb-2">Description</label>
                    <textarea
                      placeholder="Describe your terrain, its condition, features, etc."
                      className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm min-h-32 resize-none"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Location */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Location</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium block mb-2">City *</label>
                    <Input
                      required
                      placeholder="e.g., New York"
                      value={formData.location_city}
                      onChange={(e) =>
                        setFormData({ ...formData, location_city: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium block mb-2">State</label>
                    <Input
                      placeholder="e.g., NY"
                      value={formData.location_state}
                      onChange={(e) =>
                        setFormData({ ...formData, location_state: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Pricing */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Pricing</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium block mb-2">Price per Hour (DT) *</label>
                    <Input
                      required
                      type="number"
                      step="0.01"
                      placeholder="50"
                      value={formData.price_per_hour}
                      onChange={(e) =>
                        setFormData({ ...formData, price_per_hour: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium block mb-2">Price per Day (DT)</label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="300 (optional)"
                      value={formData.price_per_day}
                      onChange={(e) =>
                        setFormData({ ...formData, price_per_day: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Capacity */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Details</h3>
                <div>
                  <label className="text-sm font-medium block mb-2">Capacity (People) *</label>
                  <Input
                    required
                    type="number"
                    placeholder="22"
                    value={formData.capacity}
                    onChange={(e) =>
                      setFormData({ ...formData, capacity: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* Sports Types */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Available Sports</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {SPORTS.map((sport) => (
                    <label key={sport} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedSports.includes(sport)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedSports([...selectedSports, sport])
                          } else {
                            setSelectedSports(
                              selectedSports.filter((s) => s !== sport)
                            )
                          }
                        }}
                        className="rounded border-input"
                      />
                      <span className="text-sm">{sport}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Amenities */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Amenities</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {AMENITIES.map((amenity) => (
                    <label key={amenity} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedAmenities.includes(amenity)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedAmenities([...selectedAmenities, amenity])
                          } else {
                            setSelectedAmenities(
                              selectedAmenities.filter((a) => a !== amenity)
                            )
                          }
                        }}
                        className="rounded border-input"
                      />
                      <span className="text-sm">{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <div className="flex gap-3">
                <Link href="/owner/dashboard" className="flex-1">
                  <Button variant="outline" className="w-full">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? 'Listing...' : 'List Terrain'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
