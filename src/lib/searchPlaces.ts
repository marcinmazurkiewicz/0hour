export interface PlaceSearchResult {
  id: number
  displayName: string
  latitude: number
  longitude: number
}

interface NominatimResult {
  place_id: number
  display_name: string
  lat: string
  lon: string
}

const SEARCH_URL = 'https://nominatim.openstreetmap.org/search'
const RESULT_LIMIT = 5

/**
 * Looks up place names via Nominatim (OSM's geocoding service). No API key
 * — the browser's own Referer header identifies the app, per Nominatim's
 * usage policy. Throws on a non-OK response; the caller decides how to
 * surface that.
 */
export async function searchPlaces(
  query: string,
  signal?: AbortSignal,
): Promise<PlaceSearchResult[]> {
  const params = new URLSearchParams({
    q: query,
    format: 'jsonv2',
    limit: String(RESULT_LIMIT),
  })

  const response = await fetch(`${SEARCH_URL}?${params.toString()}`, { signal })

  if (!response.ok) {
    throw new Error(`Nominatim search failed with status ${response.status}`)
  }

  const results = (await response.json()) as NominatimResult[]

  return results.map((result) => ({
    id: result.place_id,
    displayName: result.display_name,
    latitude: Number(result.lat),
    longitude: Number(result.lon),
  }))
}
