import { STORY_CHAPTERS } from '../../config/story'
import finalFrame from '../../assets/images/final-frame.webp'

/**
 * Reduced-motion version of the film: the same nine chapters as still
 * frames with their words, in plain document flow. No scrubbing, no pinning.
 */
export function StaticStory() {
  return (
    <section id="film" aria-labelledby="film-heading" className="px-5 py-24 sm:px-8 lg:px-[clamp(2rem,4.5vw,5rem)]">
      <h2 id="film-heading" className="display-caps max-w-[14ch] text-display">
        How it's made
      </h2>
      <ol className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {STORY_CHAPTERS.map((chapter) => (
          <li key={chapter.id}>
            <img
              src={chapter.still}
              alt={`${chapter.title}: ${chapter.subtitle}`}
              width={540}
              height={960}
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] w-full bg-forest object-cover"
            />
            <p className="mt-5 numeral text-2xl text-lime">{chapter.number}</p>
            <h3 className="mt-2 text-title font-medium">{chapter.title}</h3>
            <p className="mt-2 max-w-[38ch] text-sage">{chapter.subtitle}</p>
          </li>
        ))}
      </ol>

      <div className="mt-24 grid items-end gap-10 lg:grid-cols-[minmax(0,26rem)_1fr]">
        <img
          src={finalFrame}
          alt="The finished virgin mojito: a tall glass of ice, lime wheels and mint on a dark slate."
          width={720}
          height={1280}
          loading="lazy"
          className="aspect-[9/16] w-full max-w-[26rem] object-cover"
        />
        <div>
          <p className="display-caps text-mega">
            Virgin
            <br />
            Mojito
          </p>
          <p className="accent-italic mt-4 text-[clamp(1.35rem,0.9rem+2.2vw,2.6rem)] text-lime-soft">
            Freshness in every sip
          </p>
          <a href="#recipe" className="mt-8 inline-block bg-lime px-6 py-3.5 font-semibold text-night hover:bg-lime-soft">
            Get the recipe
          </a>
        </div>
      </div>
    </section>
  )
}
