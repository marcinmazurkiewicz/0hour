import { useEffect, useState } from 'react'
import { searchPlaces, type PlaceSearchResult } from '../lib/searchPlaces'

export type PlaceSearchStatus = 'idle' | 'loading' | 'success' | 'error'

export interface UsePlaceSearchResult {
  query: string
  setQuery: (query: string) => void
  status: PlaceSearchStatus
  results: PlaceSearchResult[]
}

const DEBOUNCE_MS = 500
const MIN_QUERY_LENGTH = 3

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

/**
 * Debounced Nominatim place-name search backing the location search box
 * (ADR-006). Waits for typing to pause before searching, and aborts a
 * still-in-flight request if a newer query supersedes it — a best-effort
 * way to stay well under Nominatim's 1 request/second usage policy from a
 * client with no server to enforce that centrally.
 */
export function usePlaceSearch(): UsePlaceSearchResult {
  const [query, setQuery] = useState('')
  // The last *actual* search's outcome ('idle' until one has ever run).
  // Once a query is long enough, 'idle' is instead derived below from
  // `query` itself, so the too-short branch never needs to setState
  // synchronously inside the effect (see react-hooks/set-state-in-effect).
  const [searchStatus, setSearchStatus] = useState<PlaceSearchStatus>('idle')
  const [results, setResults] = useState<PlaceSearchResult[]>([])
  const isQueryTooShort = query.trim().length < MIN_QUERY_LENGTH

  useEffect(() => {
    if (isQueryTooShort) {
      return
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => {
      setSearchStatus('loading')
      searchPlaces(query, controller.signal)
        .then((found) => {
          setResults(found)
          setSearchStatus('success')
        })
        .catch((error: unknown) => {
          if (!isAbortError(error)) {
            setSearchStatus('error')
          }
        })
    }, DEBOUNCE_MS)

    return () => {
      clearTimeout(timeoutId)
      controller.abort()
    }
  }, [query, isQueryTooShort])

  return {
    query,
    setQuery,
    status: isQueryTooShort ? 'idle' : searchStatus,
    results: isQueryTooShort ? [] : results,
  }
}
