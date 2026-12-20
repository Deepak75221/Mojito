import { useEffect, useRef, useState } from 'react'
import { INGREDIENTS } from '../config/site'
import { STORY_CHAPTERS } from '../config/story'

/**
 * The recipe. Wide screens: a pinned frame on the left that swaps to the
 * film still of whichever ingredient is centred in the viewport.
 * Narrow screens: each ingredient carries its own still.
 */
export function Ingredients() {
  const [active, setActive] = useState(0)
  const rowRefs = useRef<(HTMLLIElement | null)[]>([])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const index = rowRefs.current.indexOf(entry.target as HTMLLIElement)
          if (index >= 0) setActive(index)
        })
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    rowRefs.current.forEach((row) => row && observer.observe(row))
    return () => observer.disconnect()
  }, [])

  return (
    <section
      id="recipe"
      aria-labelledby="recipe-heading"
      className="relative z-10 bg-night px-5 py-[clamp(5rem,14svh,10rem)] sm:px-8 lg:px-[clamp(2rem,4.5vw,5rem)]"
    >
      <header className="max-w-5xl">
        <h2 id="recipe-heading" className="text-display">
          <span className="display-caps block">Five ingredients.</span>
          <span className="accent-italic block pl-[1.2em] text-lime-soft">One tall glass.</span>
        </h2>
        <p className="mt-6 max-w-[42ch] text-lede text-sage">
          Serves one. Takes about two minutes, and every part of it is in the film above.
        </p>
      </header>

      <div className="mt-[clamp(3rem,9svh,6rem)] grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-[clamp(3rem,6vw,7rem)]">
        {/* Pinned still, wide screens only */}
        <div aria-hidden="true" className="hidden lg:block">
          <div className="sticky top-[12svh] aspect-[4/5] max-h-[76svh] overflow-hidden bg-forest">
            {INGREDIENTS.map((ingredient, i) => (
              <img
                key={ingredient.id}
                src={STORY_CHAPTERS[ingredient.stillChapter]?.still}
                alt=""
                loading="lazy"
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[900ms] ease-cinema ${
                  i === active ? 'scale-100 opacity-100' : 'scale-[1.04] opacity-0'
                }`}
              />
            ))}
          </div>
        </div>

        <ul className="flex flex-col">
          {INGREDIENTS.map((ingredient, i) => (
            <li
              key={ingredient.id}
              ref={(node) => {
                rowRefs.current[i] = node
              }}
              className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-5 py-[clamp(1.5rem,5svh,3.25rem)] sm:grid-cols-[6rem_minmax(0,1fr)] lg:block lg:py-[clamp(2rem,9svh,5rem)]"
            >
              <img
                src={STORY_CHAPTERS[ingredient.stillChapter]?.still}
                alt=""
                loading="lazy"
                decoding="async"
                className="row-span-2 aspect-[4/5] w-full bg-forest object-cover lg:hidden"
              />
              <h3
                className={`display-caps text-[clamp(1.6rem,0.9rem+3.4vw,4.25rem)] leading-[0.95] transition-colors duration-700 ${
                  i === active ? 'lg:text-mist' : 'lg:text-moss'
                }`}
              >
                {ingredient.name}
              </h3>
              <p className="mt-2 text-lede lg:mt-4">
                <span className="block text-lime">{ingredient.amount}</span>
                <span className="block text-sage">{ingredient.note}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
