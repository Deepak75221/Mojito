import { STORY_CHAPTERS } from '../../config/story'
import { useActiveChapter } from '../../hooks/useActiveChapter'

/**
 * Ambient tint behind the film that shifts with each chapter's palette.
 *
 * Performance: each tint is painted ONCE as its own radial-gradient layer and
 * chapters crossfade with opacity (compositor-only). An earlier version
 * transitioned background-color under a mask-image, which repainted a
 * full-viewport masked surface every frame and cost ~3× the frame budget.
 */
export function Atmosphere() {
  const active = useActiveChapter()
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
      {STORY_CHAPTERS.map((chapter, i) => (
        <div
          key={chapter.id}
          className="absolute inset-0 transition-opacity duration-[1400ms] ease-cinema"
          style={{
            opacity: i === active ? 0.6 : 0,
            backgroundImage: `radial-gradient(60% 55% at 50% 50%, ${chapter.tone} 0%, transparent 100%)`,
          }}
        />
      ))}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_40%,var(--color-night)_100%)]" />
    </div>
  )
}
