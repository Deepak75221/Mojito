import { useScrollEngine } from '../lib/scroll/scroll-context'

const YEAR = new Date().getFullYear()

export function Footer() {
  const engine = useScrollEngine()
  return (
    <footer className="relative overflow-hidden bg-night px-5 pt-[clamp(4rem,12svh,8rem)] pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-8 lg:px-[clamp(2rem,4.5vw,5rem)]">
      <p aria-hidden="true" className="display-caps text-[clamp(3rem,0.2rem+14.2vw,15rem)] leading-[0.82] text-moss">
        Virgin
        <br />
        Mojito
      </p>
      <div className="mt-12 flex flex-col gap-6 text-sm text-sage sm:flex-row sm:items-end sm:justify-between">
        <p className="max-w-[48ch]">
          No alcohol, nothing missing. Set in Archivo and Bodoni Moda.
          <br />© {YEAR} Virgin Mojito
        </p>
        <button
          type="button"
          onClick={() => engine.scrollTo(0, { duration: 2.4 })}
          className="self-start text-mist underline decoration-mist/40 underline-offset-[6px] hover:decoration-lime sm:self-auto"
        >
          Back to the top
        </button>
      </div>
    </footer>
  )
}
