import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { usePlaceSearch } from './usePlaceSearch'
import { searchPlaces, type PlaceSearchResult } from '../lib/searchPlaces'

vi.mock('../lib/searchPlaces', () => ({
  searchPlaces: vi.fn(),
}))

const mockSearchPlaces = vi.mocked(searchPlaces)

const WARSAW: PlaceSearchResult[] = [
  { id: 1, displayName: 'Warsaw, Poland', latitude: 52.2333742, longitude: 21.0711489 },
]
const KRAKOW: PlaceSearchResult[] = [
  { id: 2, displayName: 'Kraków, Poland', latitude: 50.0619474, longitude: 19.9368564 },
]

describe('usePlaceSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mockSearchPlaces.mockReset()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('stays idle and never searches for a query shorter than 3 characters', async () => {
    const { result } = renderHook(() => usePlaceSearch())

    act(() => {
      result.current.setQuery('ab')
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000)
    })

    expect(mockSearchPlaces).not.toHaveBeenCalled()
    expect(result.current.status).toBe('idle')
  })

  it('searches once after the user pauses typing for the debounce window', async () => {
    mockSearchPlaces.mockResolvedValue(WARSAW)
    const { result } = renderHook(() => usePlaceSearch())

    act(() => {
      result.current.setQuery('Warsaw')
    })
    expect(result.current.status).toBe('idle')

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })

    expect(mockSearchPlaces).toHaveBeenCalledTimes(1)
    expect(mockSearchPlaces).toHaveBeenCalledWith('Warsaw', expect.anything())
    expect(result.current.status).toBe('success')
    expect(result.current.results).toEqual(WARSAW)
  })

  it('resets the debounce timer on further typing, never searching for an abandoned intermediate query', async () => {
    mockSearchPlaces.mockResolvedValue(WARSAW)
    const { result } = renderHook(() => usePlaceSearch())

    act(() => {
      result.current.setQuery('War')
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300)
    })
    act(() => {
      result.current.setQuery('Warsaw')
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })

    expect(mockSearchPlaces).toHaveBeenCalledTimes(1)
    expect(mockSearchPlaces).toHaveBeenCalledWith('Warsaw', expect.anything())
  })

  it('aborts a superseded in-flight request and only reflects the latest query', async () => {
    // A real fetch() rejects with AbortError once its signal aborts — mimic
    // that so the mock is a faithful stand-in for production behavior.
    mockSearchPlaces.mockImplementationOnce(
      (_query: string, signal?: AbortSignal) =>
        new Promise<PlaceSearchResult[]>((_resolve, reject) => {
          signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')))
        }),
    )
    mockSearchPlaces.mockImplementationOnce(() => Promise.resolve(KRAKOW))

    const { result } = renderHook(() => usePlaceSearch())

    act(() => {
      result.current.setQuery('Warsaw')
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })
    expect(mockSearchPlaces).toHaveBeenCalledTimes(1)
    const firstSignal = mockSearchPlaces.mock.calls[0][1] as AbortSignal

    act(() => {
      result.current.setQuery('Kraków')
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })

    expect(firstSignal.aborted).toBe(true)
    expect(result.current.results).toEqual(KRAKOW)
    expect(result.current.status).toBe('success')
  })

  it('sets an error status when the search fails for a reason other than abort', async () => {
    mockSearchPlaces.mockRejectedValue(new Error('network down'))
    const { result } = renderHook(() => usePlaceSearch())

    act(() => {
      result.current.setQuery('Warsaw')
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })

    expect(result.current.status).toBe('error')
  })

  it('does not set an error status when the request was aborted', async () => {
    mockSearchPlaces.mockImplementation(
      (_query: string, signal?: AbortSignal) =>
        new Promise<PlaceSearchResult[]>((_resolve, reject) => {
          signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')))
        }),
    )
    const { result } = renderHook(() => usePlaceSearch())

    act(() => {
      result.current.setQuery('Warsaw')
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })
    act(() => {
      result.current.setQuery('Warsawa')
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })

    expect(result.current.status).not.toBe('error')
  })
})
