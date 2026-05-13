declare module 'leaflet' {
  export interface Map {
    removeLayer(layer: Marker): this
    setView(center: [number, number], zoom: number): this
  }

  export interface Marker {
    bindPopup(content: string): this
    addTo(map: Map): this
    openPopup(): this
  }

  export function map(element: HTMLElement): Map
  export function marker(
    coordinates: [number, number],
    options?: { title?: string },
  ): Marker
  export function tileLayer(
    urlTemplate: string,
    options?: { attribution?: string; maxZoom?: number },
  ): { addTo(map: Map): void }
}
