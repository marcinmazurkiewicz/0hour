import { useCallback, useEffect, useRef, type RefObject } from 'react'
import { Map as MapLibreMap, Marker, type MapMouseEvent } from 'maplibre-gl'

export interface LocationMapSelection {
  latitude: number
  longitude: number
}

export interface UseLocationMapResult {
  /** Pans/zooms the map to a location (e.g. a chosen search result) and selects it, just like a click. */
  flyTo: (latitude: number, longitude: number) => void
}

const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty'
const COORDINATE_DECIMALS = 5
const SEARCH_RESULT_ZOOM = 10

function round(value: number): number {
  return Number(value.toFixed(COORDINATE_DECIMALS))
}

/** Rounds a point, moves the marker to it, and reports it as the selection. */
function selectPoint(
  map: MapLibreMap,
  marker: Marker,
  onSelect: (selection: LocationMapSelection) => void,
  latitude: number,
  longitude: number,
) {
  const roundedLatitude = round(latitude)
  const roundedLongitude = round(longitude)
  marker.setLngLat([roundedLongitude, roundedLatitude]).addTo(map)
  onSelect({ latitude: roundedLatitude, longitude: roundedLongitude })
}

/**
 * Renders an OpenFreeMap/MapLibre map into `containerRef` and reports each
 * click — or `flyTo()` call — as `{ latitude, longitude }`, moving a single
 * marker to the point rather than adding a new one each time.
 */
export function useLocationMap(
  containerRef: RefObject<HTMLDivElement | null>,
  onSelect: (selection: LocationMapSelection) => void,
): UseLocationMapResult {
  const onSelectRef = useRef(onSelect)
  const mapRef = useRef<MapLibreMap | null>(null)
  const markerRef = useRef<Marker | null>(null)

  useEffect(() => {
    onSelectRef.current = onSelect
  }, [onSelect])

  useEffect(() => {
    const container = containerRef.current
    if (!container) {
      return
    }

    const map = new MapLibreMap({
      container,
      style: STYLE_URL,
      center: [0, 0],
      zoom: 1,
    })
    const marker = new Marker()
    mapRef.current = map
    markerRef.current = marker

    function handleClick(event: MapMouseEvent) {
      selectPoint(map, marker, onSelectRef.current, event.lngLat.lat, event.lngLat.lng)
    }

    map.on('click', handleClick)

    return () => {
      map.off('click', handleClick)
      map.remove()
      mapRef.current = null
      markerRef.current = null
    }
  }, [containerRef])

  const flyTo = useCallback((latitude: number, longitude: number) => {
    const map = mapRef.current
    const marker = markerRef.current
    if (!map || !marker) {
      return
    }

    map.flyTo({ center: [longitude, latitude], zoom: SEARCH_RESULT_ZOOM })
    selectPoint(map, marker, onSelectRef.current, latitude, longitude)
  }, [])

  return { flyTo }
}
