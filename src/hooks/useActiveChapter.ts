import { useEffect, useRef, useState } from 'react'
import { useStoryTimelineContext } from '../lib/story/story-context'

/**
 * Active chapter index as React state. Updates only when the chapter
 * changes (≈9 times per pass), never per frame.
 */
export function useActiveChapter(): number {
  const timeline = useStoryTimelineContext()
  const [active, setActive] = useState(() => timeline.getFrame().chapterIndex)
  const activeRef = useRef(active)
  useEffect(
    () =>
      timeline.subscribe((frame) => {
        if (frame.chapterIndex === activeRef.current) return
        activeRef.current = frame.chapterIndex
        setActive(frame.chapterIndex)
      }),
    [timeline],
  )
  return active
}
