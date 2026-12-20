import { useRef } from 'react'
import { METHOD } from '../config/site'
import { useParallax } from '../hooks/useParallax'
import glass640 from '../assets/images/mojito-glass-640.webp'
import glass1100 from '../assets/images/mojito-glass-1100.webp'

/** Method: four ordered steps beside the finished glass. */
export function Craft() {
  const imageRef = useRef<HTMLImageElement>(null)
  useParallax(imageRef, 0.12)

  return (
    <section
      id="method"
      aria-labelledby="method-heading"
      className="relative bg-forest px-5 py-[clamp(5rem,14svh,10rem)] sm:px-8 lg:px-[clamp(2rem,4.5vw,5rem)]"
    >
      <div className="grid gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:grid-rows-[auto_1fr] lg:gap-x-[clamp(3rem,7vw,8rem)] lg:gap-y-0">
        <h2 id="method-heading" className="text-display lg:col-start-1 lg:row-start-1">
          <span className="display-caps block">Two minutes,</span>
          <span className="accent-italic block pl-[1.2em] text-lime-soft">start to finish.</span>
        </h2>

        <div className="relative overflow-hidden lg:sticky lg:top-[10svh] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <img
            ref={imageRef}
            src={glass1100}
            srcSet={`${glass640} 640w, ${glass1100} 1100w`}
            sizes="(min-width: 1024px) 45vw, 100vw"
            width={1100}
            height={1423}
            loading="lazy"
            decoding="async"
            alt="The finished drink: lime wheels and mint suspended in ice and soda."
            className="aspect-[4/5] w-full scale-110 object-cover lg:max-h-[88svh]"
          />
        </div>

        <ol className="flex flex-col gap-[clamp(2rem,5svh,3.25rem)] lg:col-start-1 lg:row-start-2 lg:mt-[clamp(2.5rem,7svh,5rem)]">
          {METHOD.map((step, i) => (
            <li key={step.title} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[4.5rem_minmax(0,1fr)]">
              <span aria-hidden="true" className="numeral text-[clamp(2.25rem,1.6rem+2.4vw,3.5rem)] leading-[0.9] text-lime">
                {i + 1}
              </span>
              <div>
                <h3 className="text-title font-medium text-mist">{step.title}</h3>
                <p className="mt-2 max-w-[46ch] text-lede text-sage">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
