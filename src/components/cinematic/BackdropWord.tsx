import { useEffect, useRef } from 'react'
import { STORY_CHAPTERS } from '../../config/story'
import { useStoryTimelineContext } from '../../lib/story/story-context'
import { chapterLocal } from '../../lib/story/mapping'
import { progressBetween } from '../../lib/math'

/**
 * One oversized word per chapter, set BEHIND the film column. The film
 * physically occludes its middle, which gives the stage depth.
 * Wide screens only: on phones the film is full-bleed and would hide it.
 */
export function BackdropWord() {
  const timeline = useStoryTimelineContext()
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([])

  useEffect(() => {
    const last: string[] = []
    return timeline.subscribe((frame) => {
      STORY_CHAPTERS.forEach((chapter, i) => {
        const element = wordRefs.current[i]
        if (!element) return
        const local = chapterLocal(chapter, frame.rawProgress)
        const presence =
          progressBetween(local, -0.2, 0.18) * (1 - progressBetween(local, 0.82, 1.15))
        const drift = (0.5 - local) * 9 // vw
        const key = presence < 0.005 ? 'off' : `${presence.toFixed(3)}|${drift.toFixed(2)}`
        if (last[i] === key) return
        last[i] = key
        if (key === 'off') {
          element.style.visibility = 'hidden'
          return
        }
        element.style.visibility = ''
        element.style.opacity = String(presence)
        element.style.transform = `translate3d(calc(-50% + ${drift}vw), -50%, 0)`
      })
    })
  }, [timeline])

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 hidden lg:block">
      {STORY_CHAPTERS.map((chapter, i) => (
        <span
          key={chapter.id}
          ref={(node) => {
            wordRefs.current[i] = node
          }}
          className="display-caps invisible absolute top-1/2 left-1/2 text-[clamp(10rem,24vw,26rem)] leading-none whitespace-nowrap text-moss/70"
        >
          {chapter.backdrop}
        </span>
      ))}
    </div>
  )
}
