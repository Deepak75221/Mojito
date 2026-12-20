import { useEffect, type RefObject } from 'react'
import { useStoryTimelineContext } from '../lib/story/story-context'
import { progressBetween } from '../lib/math'

/**
 * Fades an element out as the closing hold begins, so chapter UI steps aside
 * for the final reveal. Writes opacity directly; no React state.
 */
export function useHoldFade(ref: RefObject<HTMLElement | null>, fadeEnd = 0.18): void {
  const timeline = useStoryTimelineContext()
  useEffect(() => {
    let last = -1
    return timeline.subscribe((frame) => {
      const element = ref.current
      if (!element) return
      const opacity = 1 - progressBetween(frame.holdProgress, 0, fadeEnd)
      const rounded = Math.round(opacity * 100) / 100
      if (rounded === last) return
      last = rounded
      element.style.opacity = String(rounded)
      element.style.visibility = rounded === 0 ? 'hidden' : ''
    })
  }, [timeline, ref, fadeEnd])
}
