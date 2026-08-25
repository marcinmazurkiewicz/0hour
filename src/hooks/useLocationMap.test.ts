import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useLocationMap } from './useLocationMap'
import type { RefObject } from 'react'

const handlers: Record<string, (event: unknown) => void> = {}
const mapOffMock = vi.fn()
const mapRemoveMock = vi.fn()
const mapFlyToMock = vi.fn()
const markerSetLngLatMock = vi.fn()
const markerAddToMock = vi.fn()

vi.mock('maplibre-gl', () => {
  class Map {
    on(event: string, handler: (e: unknown) => void) {
      handlers[event] = handler
    }
    off = mapOffMock
    remove = mapRemoveMock
    flyTo = mapFlyToMock
  }
  class Marker {
    setLngLat(...args: unknown[]) {
      markerSetLngLatMock(...args)
      return this
    }
    addTo(...args: unknown[]) {
      markerAddToMock(...args)
      return this
    }
  }
  return { Map, Marker }
})

function makeContainerRef(): RefObject<HTMLDivElement | null> {
  return { current: document.createElement('div') }
}

describe('useLocationMap', () => {
  beforeEach(() => {
    mapOffMock.mockClear()
    mapRemoveMock.mockClear()
    mapFlyToMock.mockClear()
    markerSetLngLatMock.mockClear()
    markerAddToMock.mockClear()
  })

  it('reports a click as rounded latitude/longitude and moves the marker to it', () => {
    const onSelect = vi.fn()
    const containerRef = makeContainerRef()

    renderHook(() => useLocationMap(containerRef, onSelect))
    handlers.click({ lngLat: { lat: 52.229712345, lng: 21.012199999 } })

    expect(onSelect).toHaveBeenCalledWith({ latitude: 52.22971, longitude: 21.0122 })
    expect(markerSetLngLatMock).toHaveBeenCalledWith([21.0122, 52.22971])
    expect(markerAddToMock).toHaveBeenCalledTimes(1)
  })

  it('moves the same marker rather than adding a new one on a second click', () => {
    const onSelect = vi.fn()
    const containerRef = makeContainerRef()

    renderHook(() => useLocationMap(containerRef, onSelect))
    handlers.click({ lngLat: { lat: 10, lng: 20 } })
    handlers.click({ lngLat: { lat: 30, lng: 40 } })

    expect(markerAddToMock).toHaveBeenCalledTimes(2)
    expect(onSelect).toHaveBeenNthCalledWith(2, { latitude: 30, longitude: 40 })
  })

  it('cleans up the map and its click handler on unmount', () => {
    const containerRef = makeContainerRef()
    const { unmount } = renderHook(() => useLocationMap(containerRef, vi.fn()))

    unmount()

    expect(mapOffMock).toHaveBeenCalledTimes(1)
    expect(mapRemoveMock).toHaveBeenCalledTimes(1)
  })

  it('does nothing when the container is not yet mounted', () => {
    const containerRef: RefObject<HTMLDivElement | null> = { current: null }

    expect(() => renderHook(() => useLocationMap(containerRef, vi.fn()))).not.toThrow()
  })

  it('flyTo pans the map, moves the marker, and reports the rounded selection', () => {
    const onSelect = vi.fn()
    const containerRef = makeContainerRef()

    const { result } = renderHook(() => useLocationMap(containerRef, onSelect))
    result.current.flyTo(52.229712345, 21.012199999)

    expect(mapFlyToMock).toHaveBeenCalledWith({
      center: [21.012199999, 52.229712345],
      zoom: 10,
    })
    expect(markerSetLngLatMock).toHaveBeenCalledWith([21.0122, 52.22971])
    expect(onSelect).toHaveBeenCalledWith({ latitude: 52.22971, longitude: 21.0122 })
  })

  it('flyTo does nothing when the map has not mounted', () => {
    const onSelect = vi.fn()
    const containerRef: RefObject<HTMLDivElement | null> = { current: null }

    const { result } = renderHook(() => useLocationMap(containerRef, onSelect))

    expect(() => result.current.flyTo(52.2297, 21.0122)).not.toThrow()
    expect(onSelect).not.toHaveBeenCalled()
  })
})
