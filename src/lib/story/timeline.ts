/**
 * Mutable, per-frame snapshot of the story. One object is reused every frame
 * (no allocation) and handed to subscribers, which write straight to the DOM.
 */
export interface StoryFrame {
  /** Unclamped section progress. Negative while approaching, >1 after leaving. */
  rawProgress: number
  /** Clamped 0 → 1. */
  progress: number
  /** Target film time in seconds for this progress. */
  time: number
  chapterIndex: number
  /** 0 → 1 across the closing hold (final frame resting). */
  holdProgress: number
  /** True while the sticky stage is on screen at all. */
  inView: boolean
}

export type StoryListener = (frame: Readonly<StoryFrame>, dt: number) => void

export interface StoryTimeline {
  subscribe: (listener: StoryListener) => () => void
  getFrame: () => Readonly<StoryFrame>
  /** Absolute page scrollY at which the section reaches `progress`. */
  scrollYForProgress: (progress: number) => number
}
