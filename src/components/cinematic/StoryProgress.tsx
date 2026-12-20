import { useEffect, useRef } from 'react'
import { FILM, STORY_CHAPTERS } from '../../config/story'
import { useActiveChapter } from '../../hooks/useActiveChapter'
import { useStoryTimelineContext } from '../../lib/story/story-context'
import { useScrollEngine } from '../../lib/scroll/scroll-context'
import { progressBetween } from '../../lib/math'

/**
 * Chapter rail. Each chapter owns a segment that fills as you scroll through
 * it. Wide screens: vertical rail with jump buttons + film timecode.
 * Narrow screens: a slim segmented bar under the navigation.
 */
export function StoryProgress() {
  const timeline = useStoryTimelineContext()
  const engine = useScrollEngine()
  const active = useActiveChapter()
  const railFills = useRef<(HTMLSpanElement | null)[]>([])
  const barFills = useRef<(HTMLSpanElement | null)[]>([])
  const timecodeRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const last: number[] = []
    let lastTime = ''
    return timeline.subscribe((frame) => {
      STORY_CHAPTERS.forEach((chapter, i) => {
        const fill = progressBetween(frame.progress, chapter.startProgress, chapter.endProgress)
        const rounded = Math.round(fill * 1000) / 1000
        if (last[i] === rounded) return
        last[i] = rounded
        const rail = railFills.current[i]
        const bar = barFills.current[i]
        if (rail) rail.style.transform = `scaleY(${rounded})`
        if (bar) bar.style.transform = `scaleX(${rounded})`
      })
      const time = frame.time.toFixed(1).padStart(4, '0')
      if (time !== lastTime && timecodeRef.current) {
        lastTime = time
        timecodeRef.current.textContent = time
      }
    })
  }, [timeline])

  const jumpTo = (index: number) => {
    const chapter = STORY_CHAPTERS[index]
    if (!chapter) return
    // Land just inside the chapter so its statement has finished entering.
    const span = chapter.endProgress - chapter.startProgress
    engine.scrollTo(timeline.scrollYForProgress(chapter.startProgress + span * 0.4), {
      duration: 1.8,
    })
  }

  return (
    <>
      {/* Narrow screens */}
      <div
        aria-hidden="true"
        className="absolute inset-x-5 top-[calc(env(safe-area-inset-top)+4.4rem)] z-40 flex gap-1 lg:hidden"
      >
        {STORY_CHAPTERS.map((chapter, i) => (
          <span key={chapter.id} className="relative h-[2px] flex-1 overflow-hidden bg-mist/20">
            <span
              ref={(node) => {
                barFills.current[i] = node
              }}
              className="absolute inset-0 origin-left scale-x-0 bg-lime"
            />
          </span>
        ))}
      </div>

      {/* Wide screens */}
      <nav
        aria-label="Film chapters"
        className="absolute top-1/2 right-[clamp(1.5rem,3.5vw,4rem)] z-40 hidden -translate-y-1/2 lg:block"
      >
        <ol className="flex flex-col items-end">
          {STORY_CHAPTERS.map((chapter, i) => {
            const isActive = i === active
            return (
              <li key={chapter.id}>
                <button
                  type="button"
                  onClick={() => jumpTo(i)}
                  aria-current={isActive ? 'step' : undefined}
                  className="group flex items-center gap-4 py-[0.3rem] text-right"
                >
                  <span
                    className={`text-sm whitespace-nowrap transition-[opacity,transform] duration-500 ease-cinema ${
                      isActive
                        ? 'translate-x-0 text-mist opacity-100'
                        : 'translate-x-2 text-sage opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100'
                    }`}
                  >
                    {chapter.title}
                  </span>
                  <span
                    className={`w-6 text-xs tabular-nums transition-colors duration-500 ${
                      isActive ? 'text-lime' : 'text-sage group-hover:text-mist'
                    }`}
                  >
                    {chapter.number}
                  </span>
                  <span className="relative block h-[clamp(1.6rem,4.2svh,2.6rem)] w-px overflow-hidden bg-mist/15">
                    <span
                      ref={(node) => {
                        railFills.current[i] = node
                      }}
                      className="absolute inset-0 origin-top scale-y-0 bg-lime"
                    />
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        <p className="mt-6 text-right text-sage tabular-nums" aria-hidden="true">
          <span ref={timecodeRef} className="text-lg text-mist">
            00.0
          </span>
          <span className="text-xs"> / {FILM.duration.toFixed(1)}s</span>
        </p>
      </nav>
    </>
  )
}
