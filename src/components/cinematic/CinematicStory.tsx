import { useRef } from 'react'
import { STORY_CHAPTERS, STORY_TRACK_SVH } from '../../config/story'
import { useStoryTimeline } from '../../hooks/useStoryTimeline'
import { StoryTimelineContext } from '../../lib/story/story-context'
import { Atmosphere } from './Atmosphere'
import { BackdropWord } from './BackdropWord'
import { ScrollVideo } from './ScrollVideo'
import { StoryTypography } from './StoryTypography'
import { StoryChapter } from './StoryChapter'
import { StoryProgress } from './StoryProgress'
import { FinalReveal } from './FinalReveal'

/**
 * The scroll-scrubbed film.
 *
 *   <section>  tall scroll track (provides the distance)
 *     <div sticky>  one viewport, pinned
 *       z-0   atmosphere (chapter tint, vignette)
 *       z-10  backdrop word (behind the film)
 *       z-20  film
 *       z-30  statement + chapter info
 *       z-40  progress rail, final reveal
 */
export function CinematicStory() {
  const sectionRef = useRef<HTMLElement>(null)
  const timeline = useStoryTimeline(sectionRef)

  return (
    <StoryTimelineContext.Provider value={timeline}>
      <section
        id="film"
        ref={sectionRef}
        aria-labelledby="film-heading"
        className="relative"
        style={{ height: `${STORY_TRACK_SVH}svh` }}
      >
        <h2 id="film-heading" className="sr-only">
          The film: how a virgin mojito is made, in nine chapters
        </h2>
        <ol className="sr-only">
          {STORY_CHAPTERS.map((chapter) => (
            <li key={chapter.id}>
              {chapter.number}. {chapter.title}. {chapter.subtitle}
            </li>
          ))}
        </ol>

        <div className="sticky top-0 h-svh overflow-hidden">
          <Atmosphere />
          <BackdropWord />
          <ScrollVideo />

          {/* Narrow screens: statement + chapter info stack at the bottom.
              Wide screens: `contents` dissolves this wrapper and each child
              places itself in the left column. */}
          <div className="absolute inset-x-0 bottom-0 z-30 flex flex-col gap-4 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 lg:contents">
            <StoryTypography />
            <StoryChapter />
          </div>

          <StoryProgress />
          <FinalReveal />
        </div>
      </section>
    </StoryTimelineContext.Provider>
  )
}
