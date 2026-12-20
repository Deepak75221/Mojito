import { useRef } from 'react'
import { CHAPTER_COUNT, STORY_CHAPTERS } from '../../config/story'
import { useActiveChapter } from '../../hooks/useActiveChapter'
import { useHoldFade } from '../../hooks/useHoldFade'

const DIGITS = STORY_CHAPTERS.map((chapter) => chapter.number.slice(-1))

/**
 * Chapter number, title and subtitle. The number rolls like a counter;
 * the title rises from a mask on each change. Visual only — the
 * accessible chapter list lives in <CinematicStory>.
 */
export function StoryChapter() {
  const active = useActiveChapter()
  const chapter = STORY_CHAPTERS[active] ?? STORY_CHAPTERS[0]!
  const rootRef = useRef<HTMLDivElement>(null)
  useHoldFade(rootRef)

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="relative lg:absolute lg:bottom-[clamp(1.75rem,6svh,4rem)] lg:left-[clamp(2rem,4.5vw,5rem)] lg:z-30 lg:w-[min(28vw,24rem)]"
    >
      <div className="flex items-baseline gap-3 lg:block">
        <p className="numeral flex items-baseline text-[1.35rem] leading-none text-lime lg:text-[clamp(3.25rem,5vw,4.75rem)]">
          <span>0</span>
          <span className="relative inline-block h-[1em] overflow-hidden">
            <span
              className="flex flex-col transition-transform duration-[900ms] ease-cinema"
              style={{ transform: `translateY(${-active}em)` }}
            >
              {DIGITS.map((digit) => (
                <span key={digit} className="block h-[1em]">
                  {digit}
                </span>
              ))}
            </span>
          </span>
          <span className="ml-2 font-sans text-xs text-sage lg:text-sm">
            / {String(CHAPTER_COUNT).padStart(2, '0')}
          </span>
        </p>

        <p className="line-mask text-sm font-semibold tracking-[0.01em] text-mist lg:mt-5 lg:text-title lg:font-medium">
          <span key={chapter.id} className="block animate-rise">
            {chapter.title}
          </span>
        </p>
      </div>

      <p
        key={chapter.id}
        className="mt-2 line-clamp-2 max-w-[34ch] animate-fade text-[0.9rem] leading-snug text-sage [animation-delay:120ms] lg:mt-3 lg:line-clamp-none lg:text-lede"
      >
        {chapter.subtitle}
      </p>
    </div>
  )
}
