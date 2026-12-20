import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import Lenis from 'lenis'
import { ScrollContext, type ScrollEngine, type TickCallback } from './scroll-context'

interface LenisProviderProps {
  children: ReactNode
  /** When false, native scrolling is used but the shared ticker still runs. */
  smooth: boolean
}

/**
 * Owns the ONE Lenis instance and the ONE requestAnimationFrame loop in the app.
 * Everything scroll-driven subscribes to this ticker instead of starting its own loop,
 * which keeps Lenis, the video scrubber and the typography in lock-step on the same frame.
 */
export function LenisProvider({ children, smooth }: LenisProviderProps) {
  const subscribers = useRef(new Set<TickCallback>())
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    const instance = smooth
      ? new Lenis({
          autoRaf: false,
          lerp: 0.085,
          wheelMultiplier: 0.9,
          smoothWheel: true,
          // Touch devices keep native momentum scrolling (best feel on iOS/Android).
          syncTouch: false,
        })
      : null
    lenisRef.current = instance

    let frame = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      instance?.raf(now)
      const scrollY = instance ? instance.scroll : window.scrollY
      subscribers.current.forEach((cb) => cb(scrollY, dt))
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      instance?.destroy()
      lenisRef.current = null
    }
  }, [smooth])

  const engine = useMemo<ScrollEngine>(
    () => ({
      getLenis: () => lenisRef.current,
      subscribe: (callback) => {
        subscribers.current.add(callback)
        return () => subscribers.current.delete(callback)
      },
      getScrollY: () => lenisRef.current?.scroll ?? window.scrollY,
      scrollTo: (target, options = {}) => {
        const instance = lenisRef.current
        if (instance) {
          instance.scrollTo(target, {
            offset: options.offset ?? 0,
            immediate: options.immediate,
            duration: options.duration ?? 1.6,
            force: true,
          })
          return
        }
        const element =
          typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
        const top =
          typeof element === 'number'
            ? element
            : element
              ? element.getBoundingClientRect().top + window.scrollY
              : 0
        window.scrollTo({ top: top + (options.offset ?? 0), behavior: 'auto' })
      },
      setLocked: (locked) => {
        const instance = lenisRef.current
        if (instance) {
          if (locked) instance.stop()
          else instance.start()
        }
        document.documentElement.style.overflow = locked ? 'hidden' : ''
      },
    }),
    [],
  )

  return <ScrollContext.Provider value={engine}>{children}</ScrollContext.Provider>
}
