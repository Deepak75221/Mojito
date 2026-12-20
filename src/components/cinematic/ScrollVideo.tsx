import { useEffect, useRef } from 'react'
import { FILM, STORY_CHAPTERS, STORY_SCROLL } from '../../config/story'
import { useVideoTimeline } from '../../hooks/useVideoTimeline'
import { useActiveChapter } from '../../hooks/useActiveChapter'
import { useStoryTimelineContext } from '../../lib/story/story-context'
import { easeInOutCubic, progressBetween } from '../../lib/math'

/** Narrow screens: during the hold the film pulls back to open space above the glass. */
const PULL_BACK = { scale: 0.16, window: [0, 0.45] as const }
const WIDE_QUERY = '(min-width: 1024px)'

/**
 * The film. Full-bleed on narrow screens (the footage is 9:16, like a phone),
 * a centred portrait column on wide screens with its edges dissolved into the page.
 */
export function ScrollVideo() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const timeline = useStoryTimelineContext()
  const status = useVideoTimeline(videoRef, timeline, {
    src: FILM.src,
    fps: FILM.fps,
    fallbackDuration: FILM.duration,
    smoothing: STORY_SCROLL.timeSmoothing,
  })
  const active = useActiveChapter()
  const frameRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wide = window.matchMedia(WIDE_QUERY)
    let last = -1
    const unsubscribe = timeline.subscribe((frame) => {
      const element = frameRef.current
      if (!element) return
      const e = wide.matches ? 0 : easeInOutCubic(progressBetween(frame.holdProgress, ...PULL_BACK.window))
      const rounded = Math.round(e * 1000) / 1000
      if (rounded === last) return
      last = rounded
      element.style.transform = rounded === 0 ? '' : `scale(${1 - PULL_BACK.scale * rounded})`
    })
    const reset = () => {
      last = -1
    }
    wide.addEventListener('change', reset)
    return () => {
      unsubscribe()
      wide.removeEventListener('change', reset)
    }
  }, [timeline])

  return (
    <div
      ref={frameRef}
      className="absolute inset-0 z-20 origin-bottom lg:inset-auto lg:top-1/2 lg:left-1/2 lg:aspect-[9/16] lg:h-[calc(100svh-5.5rem)] lg:-translate-x-1/2 lg:-translate-y-1/2"
      data-film-status={status}
    >
      <video
        ref={videoRef}
        className="h-full w-full bg-forest object-cover"
        poster={FILM.poster}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
        tabIndex={-1}
      />

      {status === 'error' && (
        <img
          key={active}
          src={STORY_CHAPTERS[active]?.still}
          alt=""
          className="absolute inset-0 h-full w-full animate-fade object-cover"
        />
      )}

      {/* Edge dissolves: the film should feel like it continues into the page. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-[22%] bg-gradient-to-b from-night/85 via-night/30 to-transparent lg:h-[16%] lg:from-night" />
        <div className="absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-night via-night/70 to-transparent lg:h-[18%] lg:via-night/40" />
        <div className="absolute inset-y-0 left-0 w-[7%] bg-gradient-to-r from-night/80 to-transparent lg:w-[18%] lg:from-night" />
        <div className="absolute inset-y-0 right-0 w-[7%] bg-gradient-to-l from-night/80 to-transparent lg:w-[18%] lg:from-night" />
      </div>
    </div>
  )
}
