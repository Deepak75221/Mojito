import { useEffect, useRef } from 'react'
import { useScrollEngine } from '../lib/scroll/scroll-context'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import glass640 from '../assets/images/mojito-glass-640.webp'
import glass1100 from '../assets/images/mojito-glass-1100.webp'

/**
 * Opening frame. "VIRGIN" sits behind the glass (the photo's edges dissolve,
 * so the glass occludes the word), "MOJITO" sits in front. One orchestrated
 * load sequence; on scroll the two words drift apart as the film approaches.
 *
 * Note: Tailwind v4 translate utilities use the CSS `translate` property, which
 * COMPOSES with `transform`. Elements whose transform is written from JS set
 * their centring in that same transform instead.
 */
export function Hero() {
  const engine = useScrollEngine()
  const reduced = usePrefersReducedMotion()
  const backWordRef = useRef<HTMLDivElement>(null)
  const frontWordRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (reduced) return
    let last = -1
    return engine.subscribe((scrollY) => {
      const p = Math.min(scrollY / window.innerHeight, 1.2)
      const rounded = Math.round(p * 1000) / 1000
      if (rounded === last) return
      last = rounded
      if (backWordRef.current) backWordRef.current.style.transform = `translate3d(${-p * 9}vw, 0, 0)`
      if (frontWordRef.current) frontWordRef.current.style.transform = `translate3d(${p * 9}vw, 0, 0)`
      if (imageRef.current) {
        imageRef.current.style.transform = `translate3d(-50%, ${p * 10}svh, 0) scale(${1 + p * 0.05})`
        imageRef.current.style.opacity = String(1 - Math.max(0, p - 0.45) * 1.4)
      }
    })
  }, [engine, reduced])

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-svh flex-col overflow-hidden px-5 pt-[calc(env(safe-area-inset-top)+5rem)] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 lg:px-[clamp(2rem,4.5vw,5rem)]"
    >
      <h1 id="hero-heading" className="sr-only">
        Virgin Mojito. Freshness in every sip.
      </h1>

      {/* Back word */}
      <div ref={backWordRef} aria-hidden="true" className="relative z-0 mt-[4svh] lg:mt-[2svh]">
        <p className="line-mask display-caps text-hero text-mist">
          <span className="block animate-rise [animation-delay:150ms]">Virgin</span>
        </p>
      </div>

      {/* Glass */}
      <div
        ref={imageRef}
        className="pointer-events-none absolute top-[calc(env(safe-area-inset-top)+7svh)] left-1/2 z-10 aspect-[1100/1423] h-[80svh] max-w-[110vw]"
        style={{ transform: 'translate3d(-50%, 0, 0)' }}
      >
        <img
          src={glass1100}
          srcSet={`${glass640} 640w, ${glass1100} 1100w`}
          sizes="(min-width: 1024px) 50vw, 80vw"
          width={1100}
          height={1423}
          alt="A tall glass of virgin mojito with lime wedges, mint and ice on a slate coaster."
          fetchPriority="high"
          decoding="async"
          className="h-full w-full animate-settle object-contain [mask-image:radial-gradient(40%_47%_at_50%_44%,#000_52%,transparent_100%)]"
        />
      </div>

      {/* Front word */}
      <div ref={frontWordRef} aria-hidden="true" className="relative z-20 mt-auto self-end">
        <p className="line-mask display-caps text-right text-hero text-mist">
          <span className="block animate-rise [animation-delay:320ms]">Mojito</span>
        </p>
      </div>

      <div className="relative z-20 mt-6 flex items-end justify-between gap-6">
        <p className="accent-italic animate-fade text-[clamp(1.25rem,0.95rem+1.5vw,2.25rem)] leading-tight text-lime-soft [animation-delay:750ms]">
          Freshness in
          <br />
          every sip
        </p>
        <a
          href="#film"
          onClick={(event) => {
            event.preventDefault()
            engine.scrollTo('#film', { duration: 2 })
          }}
          className="group flex animate-fade flex-col items-end gap-3 text-right text-sm text-mist/80 [animation-delay:950ms] hover:text-lime"
        >
          <span>
            Scroll to watch
            <br className="sm:hidden" /> it being made
          </span>
          <span aria-hidden="true" className="relative block h-12 w-px overflow-hidden bg-mist/20">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[cue_2.4s_var(--ease-cinema)_infinite] bg-lime" />
          </span>
        </a>
      </div>
    </section>
  )
}
