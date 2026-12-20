import { useEffect, useRef } from 'react'
import { useStoryTimelineContext } from '../../lib/story/story-context'
import { useScrollEngine } from '../../lib/scroll/scroll-context'
import { easeOutCubic, easeOutQuart, progressBetween } from '../../lib/math'

const TITLE_WORDS = ['Virgin', 'Mojito'] as const

/** Windows within the closing hold (0 → 1). */
const REVEAL = {
  scrim: [0, 0.35],
  title: [0.04, 0.5],
  wordStagger: 0.09,
  /** Horizontal spread per letter before it settles, in % of the letter's width. */
  letterSpread: 38,
  tagline: [0.3, 0.6],
  actions: [0.44, 0.74],
  actionsInteractiveAt: 0.6,
} as const

/**
 * The payoff. While the final frame holds, the name rises over the soft
 * background above the glass, letters drawing together. Then the line,
 * then the actions.
 */
export function FinalReveal() {
  const timeline = useStoryTimelineContext()
  const engine = useScrollEngine()
  const scrimRef = useRef<HTMLDivElement>(null)
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([])
  const letterRefs = useRef<(HTMLSpanElement | null)[][]>([])
  const taglineRef = useRef<HTMLParagraphElement>(null)
  const actionsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let lastHold = -1
    let interactive = false
    return timeline.subscribe((frame) => {
      const h = frame.holdProgress
      if (h === lastHold) return
      lastHold = h

      if (scrimRef.current) {
        scrimRef.current.style.opacity = String(progressBetween(h, ...REVEAL.scrim))
      }

      TITLE_WORDS.forEach((word, w) => {
        const delay = w * REVEAL.wordStagger
        const e = easeOutQuart(progressBetween(h, REVEAL.title[0] + delay, REVEAL.title[1] + delay))
        const wordEl = wordRefs.current[w]
        if (wordEl) wordEl.style.transform = `translate3d(0, ${(1 - e) * 105}%, 0)`
        const center = (word.length - 1) / 2
        letterRefs.current[w]?.forEach((letter, i) => {
          if (letter) {
            letter.style.transform = `translate3d(${(i - center) * REVEAL.letterSpread * (1 - e)}%, 0, 0)`
          }
        })
      })

      const tagline = easeOutCubic(progressBetween(h, ...REVEAL.tagline))
      if (taglineRef.current) {
        taglineRef.current.style.opacity = String(tagline)
        taglineRef.current.style.transform = `translate3d(0, ${(1 - tagline) * 0.6}em, 0)`
      }

      const actions = easeOutCubic(progressBetween(h, ...REVEAL.actions))
      const actionsEl = actionsRef.current
      if (actionsEl) {
        actionsEl.style.opacity = String(actions)
        actionsEl.style.transform = `translate3d(0, ${(1 - actions) * 1}rem, 0)`
        const nowInteractive = actions >= REVEAL.actionsInteractiveAt
        if (nowInteractive !== interactive) {
          interactive = nowInteractive
          actionsEl.inert = !nowInteractive
        }
      }
    })
  }, [timeline])

  return (
    <div className="pointer-events-none absolute inset-0 z-40">
      <div
        ref={scrimRef}
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[62%] bg-gradient-to-b from-night/85 via-night/45 to-transparent opacity-0"
      />

      <div className="absolute inset-x-0 top-[calc(env(safe-area-inset-top)+6.75rem)] px-5 text-center lg:top-[clamp(4.25rem,8.5svh,6rem)]">
        <h2 className="display-caps text-mega text-mist lg:text-[clamp(4rem,7.4vw,9rem)] lg:whitespace-nowrap">
          <span className="sr-only">Virgin Mojito</span>
          {TITLE_WORDS.map((word, w) => (
            <span key={word} aria-hidden="true" className="line-mask lg:mx-[0.18em] lg:inline-block">
              <span
                ref={(node) => {
                  wordRefs.current[w] = node
                }}
                className="block"
                style={{ transform: 'translate3d(0, 105%, 0)' }}
              >
                {word.split('').map((letter, i) => (
                  <span
                    key={`${letter}-${i}`}
                    ref={(node) => {
                      if (!letterRefs.current[w]) letterRefs.current[w] = []
                      letterRefs.current[w][i] = node
                    }}
                    className="inline-block"
                  >
                    {letter}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </h2>
        <p
          ref={taglineRef}
          className="accent-italic mt-[0.55em] text-[clamp(1.35rem,0.9rem+2.2vw,2.6rem)] text-lime-soft opacity-0 lg:mt-[0.3em] lg:text-[clamp(1.5rem,2.1vw,2.4rem)]"
        >
          Freshness in every sip
        </p>
      </div>

      <div
        ref={actionsRef}
        inert
        className="pointer-events-auto absolute inset-x-5 bottom-[max(1.5rem,env(safe-area-inset-bottom))] flex flex-wrap items-center justify-center gap-x-6 gap-y-3 opacity-0 lg:inset-x-auto lg:bottom-[clamp(1.75rem,6svh,4rem)] lg:left-[clamp(2rem,4.5vw,5rem)] lg:justify-start"
      >
        <button
          type="button"
          onClick={() => engine.scrollTo('#recipe', { duration: 1.8 })}
          className="bg-lime px-6 py-3.5 text-[0.95rem] font-semibold text-night transition-colors duration-300 hover:bg-lime-soft"
        >
          Get the recipe
        </button>
        <button
          type="button"
          onClick={() => engine.scrollTo(timeline.scrollYForProgress(0), { duration: 2.4 })}
          className="py-3 text-[0.95rem] text-mist underline decoration-mist/40 underline-offset-[6px] transition-colors duration-300 hover:decoration-lime"
        >
          Watch it again
        </button>
      </div>
    </div>
  )
}
