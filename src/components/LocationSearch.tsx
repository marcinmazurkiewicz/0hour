import { usePlaceSearch } from '../hooks/usePlaceSearch'

export interface LocationSearchProps {
  onResultSelected: (selection: { latitude: number; longitude: number }) => void
  /** Overrides the input's id — needed when more than one LocationSearch is on the page at once (e.g. the Compare tab). */
  id?: string
}

/**
 * Place-name search backing the map: a plain input plus an inline result
 * list, not a full ARIA combobox — a deliberate scope decision matching the
 * rest of this app's plain, semantic-HTML accessibility approach (ADR-006).
 */
export function LocationSearch({ onResultSelected, id = 'place-search' }: LocationSearchProps) {
  const { query, setQuery, status, results } = usePlaceSearch()

  return (
    <div className="location-search">
      <div className="location-search__field">
        <label htmlFor={id}>Search for a place</label>
        <input
          id={id}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      {status === 'loading' && <p className="location-search__status">Searching…</p>}

      {status === 'success' && results.length === 0 && (
        <p className="location-search__status">No places found for "{query}".</p>
      )}

      {status === 'error' && (
        <p role="alert" className="location-search__error">
          Couldn't search for places. Try again.
        </p>
      )}

      {status === 'success' && results.length > 0 && (
        <ul className="location-search__results">
          {results.map((result) => (
            <li key={result.id} className="location-search__result">
              <button
                type="button"
                onClick={() =>
                  onResultSelected({ latitude: result.latitude, longitude: result.longitude })
                }
              >
                {result.displayName}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
