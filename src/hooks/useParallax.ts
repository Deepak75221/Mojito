import { useEffect, type RefObject } from 'react'
import { useScrollEngine } from '../lib/scroll/scroll-context'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

/**
 * Vertical parallax on the shared ticker. `strength` is the fraction of the
 * element's distance from viewport centre to move it (0.1 = subtle).
 * Layout is read on resize only; off-screen elements are skipped.
 */
export function useParallax(ref: RefObject<HTMLElement | null>, strength: number): void {
  const engine = useScrollEngine()
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const element = ref.current
    if (!element || reduced) return
    let top = 0
    let height = 0
    let viewport = window.innerHeight
    const measure = () => {
      const previous = element.style.transform
      element.style.transform = ''
      const rect = element.getBoundingClientRect()
      top = rect.top + window.scrollY
      height = rect.height
      viewport = window.innerHeight
      element.style.transform = previous
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)

    let last = Number.NaN
    const unsubscribe = engine.subscribe((scrollY) => {
      if (scrollY + viewport < top - 200 || scrollY > top + height + 200) return
      const offset = top + height / 2 - (scrollY + viewport / 2)
      const y = Math.round(offset * -strength * 10) / 10
      if (y === last) return
      last = y
      element.style.transform = `translate3d(0, ${y}px, 0)`
    })
    return () => {
      observer.disconnect()
      unsubscribe()
      element.style.transform = ''
    }
  }, [ref, strength, engine, reduced])
}
