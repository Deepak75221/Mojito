import { createContext, useContext } from 'react'
import type Lenis from 'lenis'

/**
 * Called once per animation frame by the single app-wide ticker.
 * `scrollY` is the smoothed (Lenis) scroll position; `dt` is in seconds.
 */
export type TickCallback = (scrollY: number, dt: number) => void

export interface ScrollToOptions {
  offset?: number
  immediate?: boolean
  duration?: number
}

export interface ScrollEngine {
  /** The Lenis instance, or null when smooth scrolling is disabled (reduced motion). */
  getLenis: () => Lenis | null
  /** Registers a per-frame callback on the shared rAF loop. Returns an unsubscribe fn. */
  subscribe: (callback: TickCallback) => () => void
  getScrollY: () => number
  scrollTo: (target: number | string | HTMLElement, options?: ScrollToOptions) => void
  /** Pause/resume scrolling, e.g. while a modal menu is open. */
  setLocked: (locked: boolean) => void
}

export const ScrollContext = createContext<ScrollEngine | null>(null)

export function useScrollEngine(): ScrollEngine {
  const engine = useContext(ScrollContext)
  if (!engine) throw new Error('useScrollEngine must be used inside <LenisProvider>')
  return engine
}
