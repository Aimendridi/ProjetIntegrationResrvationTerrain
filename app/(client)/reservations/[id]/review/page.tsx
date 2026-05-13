'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Star } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface Reservation {
  id: string
  terrain_id: string
  status: string
  terrains?: {
    name: string
  }
}

export default function ReviewPage() {
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()
  const reservationId = params.id as string

  const [reservation, setReservation] = useState<Reservation | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  useEffect(() => {
    const fetchReservation = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
          router.push('/auth/login')
          return
        }

        const response = await fetch(`/api/reservations/${reservationId}`)
        if (response.ok) {
          const data = await response.json()
          setReservation(data)
        }
      } catch (error) {
        console.error('Error fetching reservation:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchReservation()
  }, [reservationId, router, supabase])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!rating || !title || !content) {
      alert('Please fill in all fields')
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch(
        `/api/terrains/${reservation?.terrain_id}/reviews`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rating,
            title,
            content,
            reservation_id: reservationId,
          }),
        }
      )

      if (response.ok) {
        alert('Review posted successfully!')
        router.push('/dashboard')
      } else {
        alert('Failed to post review')
      }
    } catch (error) {
      console.error('Error posting review:', error)
      alert('Error posting review')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    )
  }

  if (!reservation) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Reservation not found</p>
          <Link href="/dashboard">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/" className="font-bold text-2xl text-primary">
            SmartTerrain
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Share Your Experience</CardTitle>
            <CardDescription>
              Help other players by reviewing {reservation.terrains?.name}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Rating */}
              <div>
                <label className="text-sm font-medium block mb-4">Rating *</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          star <= (hoverRating || rating)
                            ? 'fill-yellow-500 text-yellow-500'
                            : 'text-muted-foreground'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                {rating > 0 && (
                  <p className="text-sm text-muted-foreground mt-2">
                    You rated this {rating} out of 5 stars
                  </p>
                )}
              </div>

              {/* Title */}
              <div>
                <label className="text-sm font-medium block mb-2">Review Title *</label>
                <Input
                  required
                  placeholder="e.g., Great field, well maintained!"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={100}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {title.length}/100
                </p>
              </div>

              {/* Content */}
              <div>
                <label className="text-sm font-medium block mb-2">Your Review *</label>
                <textarea
                  required
                  placeholder="Tell us about your experience. What did you like? What could be improved?"
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm min-h-40 resize-none"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  maxLength={1000}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {content.length}/1000
                </p>
              </div>

              {/* Submit */}
              <div className="flex gap-3">
                <Link href="/dashboard" className="flex-1">
                  <Button variant="outline" className="w-full">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" disabled={submitting} className="flex-1">
                  {submitting ? 'Posting...' : 'Post Review'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Info Box */}
        <Card className="mt-8 bg-muted/30 border-muted">
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-2">Review Guidelines</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Be honest and fair in your assessment</li>
              <li>• Share specific details about your experience</li>
              <li>• Be respectful and constructive</li>
              <li>• Avoid spam or irrelevant content</li>
              <li>• Reviews are moderated before publishing</li>
            </ul>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
