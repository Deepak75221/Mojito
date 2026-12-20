import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useScrollEngine } from '../lib/scroll/scroll-context'
import { chapterIndexAt, progressToTime } from '../lib/story/mapping'
import type { StoryFrame, StoryListener, StoryTimeline } from '../lib/story/timeline'
import { HOLD_START } from '../config/story'
import { clamp, progressBetween } from '../lib/math'

interface SectionMetrics {
  top: number
  scrollable: number
  viewport: number
}

/**
 * Turns the page scroll into a normalized timeline for one tall section.
 *
 *   Lenis scrollY ─► rawProgress ─► progress ─► film time / chapter / hold
 *
 * Layout is measured only on resize (ResizeObserver), never per frame,
 * so the hot path is pure arithmetic.
 */
export function useStoryTimeline(sectionRef: RefObject<HTMLElement | null>): StoryTimeline {
  const engine = useScrollEngine()
  const listeners = useRef(new Set<StoryListener>())
  const metrics = useRef<SectionMetrics>({ top: 0, scrollable: 1, viewport: 1 })
  const frame = useRef<StoryFrame>({
    rawProgress: 0,
    progress: 0,
    time: 0,
    chapterIndex: 0,
    holdProgress: 0,
    inView: false,
  })

  // Measure the section (only when its size or the viewport changes).
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const measure = () => {
      const rect = section.getBoundingClientRect()
      const viewport = window.innerHeight
      metrics.current = {
        top: rect.top + window.scrollY,
        scrollable: Math.max(1, rect.height - viewport),
        viewport,
      }
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(section)
    observer.observe(document.body)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [sectionRef, engine])

  // Per-frame update on the shared ticker.
  useEffect(() => {
    let lastScroll = Number.NaN
    return engine.subscribe((scrollY, dt) => {
      const m = metrics.current
      const f = frame.current
      if (scrollY !== lastScroll) {
        lastScroll = scrollY
        const raw = (scrollY - m.top) / m.scrollable
        f.rawProgress = raw
        f.progress = clamp(raw)
        f.time = progressToTime(f.progress)
        f.chapterIndex = chapterIndexAt(f.progress)
        f.holdProgress = progressBetween(f.progress, HOLD_START, 1)
        f.inView = scrollY > m.top - m.viewport && scrollY < m.top + m.scrollable + m.viewport
      }
      // Listeners always run: some (video smoothing) keep converging after scroll stops.
      if (f.inView) listeners.current.forEach((listener) => listener(f, dt))
    })
  }, [engine])

  return useMemo<StoryTimeline>(
    () => ({
      subscribe: (listener) => {
        listeners.current.add(listener)
        listener(frame.current, 0)
        return () => listeners.current.delete(listener)
      },
      getFrame: () => frame.current,
      scrollYForProgress: (progress) =>
        metrics.current.top + clamp(progress) * metrics.current.scrollable,
    }),
    [],
  )
}
