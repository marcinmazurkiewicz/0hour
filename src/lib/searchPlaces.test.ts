import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { searchPlaces } from './searchPlaces'

const NOMINATIM_FIXTURE = [
  {
    place_id: 12345,
    display_name: 'Warsaw, Masovian Voivodeship, Poland',
    lat: '52.2333742',
    lon: '21.0711489',
  },
]

function mockFetchOnce(body: unknown, ok = true, status = 200) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok,
    status,
    json: () => Promise.resolve(body),
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('searchPlaces', () => {
  beforeEach(() => {
    vi.unstubAllGlobals()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('parses Nominatim results into numeric latitude/longitude', async () => {
    mockFetchOnce(NOMINATIM_FIXTURE)

    const results = await searchPlaces('Warsaw')

    expect(results).toEqual([
      {
        id: 12345,
        displayName: 'Warsaw, Masovian Voivodeship, Poland',
        latitude: 52.2333742,
        longitude: 21.0711489,
      },
    ])
  })

  it('requests the Nominatim search endpoint with the query, jsonv2 format, and a result limit', async () => {
    const fetchMock = mockFetchOnce([])

    await searchPlaces('Kraków')

    const requestedUrl = new URL(fetchMock.mock.calls[0][0] as string)
    expect(requestedUrl.origin + requestedUrl.pathname).toBe(
      'https://nominatim.openstreetmap.org/search',
    )
    expect(requestedUrl.searchParams.get('q')).toBe('Kraków')
    expect(requestedUrl.searchParams.get('format')).toBe('jsonv2')
    expect(requestedUrl.searchParams.get('limit')).toBe('5')
  })

  it('forwards the given AbortSignal to fetch', async () => {
    const fetchMock = mockFetchOnce([])
    const controller = new AbortController()

    await searchPlaces('Warsaw', controller.signal)

    expect(fetchMock.mock.calls[0][1]).toMatchObject({ signal: controller.signal })
  })

  it('throws when the response is not ok', async () => {
    mockFetchOnce([], false, 503)

    await expect(searchPlaces('Warsaw')).rejects.toThrow(/503/)
  })

  it('returns an empty array when there are no matches', async () => {
    mockFetchOnce([])

    const results = await searchPlaces('a query with no matches')

    expect(results).toEqual([])
  })
})
