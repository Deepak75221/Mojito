import { useEffect, useRef } from 'react'
import { STORY_CHAPTERS } from '../../config/story'
import { useStoryTimelineContext } from '../../lib/story/story-context'
import { chapterLocal } from '../../lib/story/mapping'
import { easeInOutCubic, easeOutCubic, progressBetween } from '../../lib/math'

/** Chapter-local windows (0 = chapter start, 1 = chapter end). */
const DEFAULT_ENTER = [-0.12, 0.34] as const
const EXIT = [0.8, 1.02] as const
/** Delay between successive lines, in chapter-local units. */
const LINE_STAGGER = 0.07

/**
 * The large statements ("THE FRESHNESS of nature"). Each line rises out of
 * its own mask as the chapter begins and lifts away as it ends, driven
 * frame-by-frame by scroll. Caps lines rise vertically; italic lines also
 * glide in from the left, giving the two voices different gestures.
 */
export function StoryTypography() {
  const timeline = useStoryTimelineContext()
  const groupRefs = useRef<(HTMLElement | null)[]>([])
  const lineRefs = useRef<(HTMLSpanElement | null)[][]>([])

  useEffect(() => {
    const lastKeys: string[][] = STORY_CHAPTERS.map(() => [])
    const groupVisible: boolean[] = STORY_CHAPTERS.map(() => true)

    return timeline.subscribe((frame) => {
      STORY_CHAPTERS.forEach((chapter, c) => {
        const group = groupRefs.current[c]
        if (!group) return
        const local = chapterLocal(chapter, frame.rawProgress)
        const [enterStart, enterEnd] = chapter.enter ?? DEFAULT_ENTER
        const visible = local > enterStart - 0.05 && local < EXIT[1] + 0.25
        if (visible !== groupVisible[c]) {
          groupVisible[c] = visible
          group.style.visibility = visible ? '' : 'hidden'
        }
        if (!visible) return

        chapter.statement.forEach((line, l) => {
          const element = lineRefs.current[c]?.[l]
          if (!element) return
          const delay = l * LINE_STAGGER
          const enter = easeOutCubic(progressBetween(local, enterStart + delay, enterEnd + delay))
          const exit = easeInOutCubic(
            progressBetween(local, EXIT[0] + delay * 0.5, EXIT[1] + delay * 0.5),
          )
          const y = (1 - enter) * 110 - exit * 110
          const x = line.voice === 'italic' ? (1 - enter) * -14 : 0
          const opacity = line.voice === 'italic' ? enter * (1 - exit) : 1
          const key = `${y.toFixed(1)}|${x.toFixed(1)}|${opacity.toFixed(2)}`
          if (lastKeys[c]![l] === key) return
          lastKeys[c]![l] = key
          element.style.transform = `translate3d(${x}%, ${y}%, 0)`
          element.style.opacity = String(opacity)
        })
      })
    })
  }, [timeline])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative h-[3em] text-statement lg:absolute lg:top-1/2 lg:left-[clamp(2rem,4.5vw,5rem)] lg:z-30 lg:h-[3.4em] lg:w-[min(38vw,38rem)] lg:-translate-y-[62%] lg:text-statement-wide"
    >
      {STORY_CHAPTERS.map((chapter, c) => (
        <p
          key={chapter.id}
          ref={(node) => {
            groupRefs.current[c] = node
          }}
          className="absolute inset-x-0 bottom-0"
        >
          {chapter.statement.map((line, l) => (
            <span key={line.text} className="line-mask" style={{ paddingLeft: `${line.indent ?? 0}em` }}>
              <span
                ref={(node) => {
                  if (!lineRefs.current[c]) lineRefs.current[c] = []
                  lineRefs.current[c][l] = node
                }}
                className={
                  line.voice === 'caps'
                    ? 'display-caps block text-mist'
                    : 'accent-italic block text-[1.12em] leading-[0.95] text-lime-soft'
                }
                style={{ transform: 'translate3d(0, 110%, 0)' }}
              >
                {line.text}
              </span>
            </span>
          ))}
        </p>
      ))}
    </div>
  )
}
