'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface Terrain {
  id: string
  name: string
  location_city: string
  latitude?: number
  longitude?: number
  hourly_price: number
  rating: number
}

interface TerrainMapProps {
  terrains: Terrain[]
  selectedTerrain?: Terrain | null
}

// Mock coordinates for major US cities
const cityCoordinates: Record<string, [number, number]> = {
  'new york': [40.7128, -74.006],
  'los angeles': [34.0522, -118.2437],
  chicago: [41.8781, -87.6298],
  houston: [29.7604, -95.3698],
  phoenix: [33.4484, -112.074],
  philadelphia: [39.9526, -75.1652],
  'san antonio': [29.4241, -98.4936],
  'san diego': [32.7157, -117.1611],
  dallas: [32.7767, -96.797],
  'san jose': [37.3382, -121.8863],
  austin: [30.2672, -97.7431],
  denver: [39.7392, -104.9903],
  seattle: [47.6062, -122.3321],
  boston: [42.3601, -71.0589],
  miami: [25.7617, -80.1918],
}

export default function TerrainMap({ terrains, selectedTerrain }: TerrainMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const markers = useRef<Record<string, L.Marker>>({})

  useEffect(() => {
    if (!mapContainer.current) return

    // Initialize map
    if (!map.current) {
      map.current = L.map(mapContainer.current).setView([39.8283, -98.5795], 4)

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map.current)
    }

    // Clear existing markers
    Object.values(markers.current).forEach((marker) => {
      map.current?.removeLayer(marker)
    })
    markers.current = {}

    // Add new markers
    terrains.forEach((terrain) => {
      let coords: [number, number] | undefined

      // Use actual coordinates if available, otherwise use city coordinates
      if (terrain.latitude && terrain.longitude) {
        coords = [terrain.latitude, terrain.longitude]
      } else if (terrain.location_city) {
        const cityLower = terrain.location_city.toLowerCase()
        coords = cityCoordinates[cityLower] || cityCoordinates['new york']
      }

      if (coords) {
        const isSelected = selectedTerrain?.id === terrain.id
        const marker = L.marker(coords, {
          title: terrain.name,
        })
          .bindPopup(
            `<div style="min-width: 200px;">
              <h3 style="font-weight: bold; margin: 0 0 8px 0;">${terrain.name}</h3>
              <p style="margin: 4px 0; color: #666;">📍 ${terrain.location_city}</p>
              <p style="margin: 4px 0; color: #666;">💰 ${terrain.hourly_price} DT/hour</p>
              <p style="margin: 4px 0; color: #666;">⭐ ${terrain.rating.toFixed(1)}</p>
            </div>`
          )
          .addTo(map.current!)

        if (isSelected) {
          marker.openPopup()
        }

        markers.current[terrain.id] = marker
      }
    })

    // Center map on selected terrain
    if (selectedTerrain) {
      let coords: [number, number] | undefined

      if (selectedTerrain.latitude && selectedTerrain.longitude) {
        coords = [selectedTerrain.latitude, selectedTerrain.longitude]
      } else if (selectedTerrain.location_city) {
        const cityLower = selectedTerrain.location_city.toLowerCase()
        coords = cityCoordinates[cityLower] || cityCoordinates['new york']
      }

      if (coords && map.current) {
        map.current.setView(coords, 12)
      }
    }
  }, [terrains, selectedTerrain])

  return <div ref={mapContainer} className="w-full h-full" />
}
