import type { EasingName } from '../lib/math'

import still01 from '../assets/images/stills/chapter-01.webp'
import still02 from '../assets/images/stills/chapter-02.webp'
import still03 from '../assets/images/stills/chapter-03.webp'
import still04 from '../assets/images/stills/chapter-04.webp'
import still05 from '../assets/images/stills/chapter-05.webp'
import still06 from '../assets/images/stills/chapter-06.webp'
import still07 from '../assets/images/stills/chapter-07.webp'
import still08 from '../assets/images/stills/chapter-08.webp'
import still09 from '../assets/images/stills/chapter-09.webp'

/* =================================================================
   FILM
   Source: public/assets/video/mojito-cinematic.mp4
   720×1280, 24 fps, 240 frames. Re-encoded all-intra (every frame a
   keyframe), no B-frames, no audio, +faststart — so any frame can be
   decoded independently when scrubbing.
================================================================= */
export const FILM = {
  src: '/assets/video/mojito-cinematic.mp4',
  poster: '/assets/video/mojito-poster.webp',
  fps: 24,
  /** Nominal length. The real `video.duration` is read at runtime and wins. */
  duration: 10,
} as const

/* =================================================================
   SCROLL
================================================================= */
export const STORY_SCROLL = {
  /** Scroll distance (in svh) given to one unit of chapter `weight`. */
  svhPerWeight: 62,
  /** Weight of the closing hold where the final frame rests and the reveal plays. */
  holdWeight: 1.9,
  /**
   * Exponential smoothing applied to the video time on top of Lenis.
   * Mostly matters on touch, where native momentum scroll is used.
   * Higher = snappier.
   */
  timeSmoothing: 14,
} as const

/* =================================================================
   CHAPTERS
   Timings are measured from the actual cuts in the footage
   (frame-differencing), NOT the storyboard. The supplied storyboard
   lists Muddling (05) before Pouring (06); the film shows the pour
   first (4.00–5.42s) and the muddle second (5.42–7.42s). The scroll
   is bound to the film, so the film's order wins here.
   The film has no separate close-up shot: chapter 07 uses the tight
   second half of the muddling shot.
================================================================= */

export type StatementLine = {
  text: string
  voice: 'caps' | 'italic'
  /** Horizontal indent in em, for editorial staggering. */
  indent?: number
}

export interface ChapterDefinition {
  id: string
  title: string
  subtitle: string
  /** The large cinematic statement set over/next to the film. */
  statement: StatementLine[]
  /** Oversized word drifting behind the film on wide screens. */
  backdrop: string
  /** Ambient tint for the atmosphere layer. */
  tone: string
  videoStart: number
  videoEnd: number
  /** Relative scroll length. 1 ≈ STORY_SCROLL.svhPerWeight svh. */
  weight: number
  /** Easing of video time within this chapter (e.g. decelerate into the final frame). */
  timeEasing?: EasingName
  /**
   * When the statement starts and finishes entering, in chapter-local progress.
   * Negative values start before the chapter (used by chapter 01 to enter while
   * the section scrolls into view).
   */
  enter?: readonly [number, number]
  /** Still frame used by the reduced-motion version and as an ingredient image. */
  still: string
}

const CHAPTER_DEFINITIONS: ChapterDefinition[] = [
  {
    id: 'ingredients',
    title: 'Fresh Ingredients',
    subtitle: 'Lime, mint, cane sugar, ice and soda. Five things, all of them fresh.',
    statement: [
      { text: 'The', voice: 'caps' },
      { text: 'Freshness', voice: 'caps' },
      { text: 'of nature', voice: 'italic', indent: 1.4 },
    ],
    backdrop: 'Fresh',
    tone: '#2c4a22',
    videoStart: 0,
    videoEnd: 0.958,
    weight: 1,
    enter: [-1.6, 0],
    still: still01,
  },
  {
    id: 'slicing',
    title: 'Slicing Lime',
    subtitle: 'Cut into wedges, so both the juice and the oils in the peel make it into the glass.',
    statement: [
      { text: 'Cut', voice: 'caps' },
      { text: 'with', voice: 'caps' },
      { text: 'precision', voice: 'italic', indent: 1.1 },
    ],
    backdrop: 'Lime',
    tone: '#3b4a1c',
    videoStart: 0.958,
    videoEnd: 2.0,
    weight: 1,
    still: still02,
  },
  {
    id: 'mint',
    title: 'Fresh Mint',
    subtitle: 'Rinsed in cold water. The youngest leaves at the top of the stem are the sweetest.',
    statement: [
      { text: 'Pure.', voice: 'caps' },
      { text: 'and aromatic', voice: 'italic', indent: 0.9 },
    ],
    backdrop: 'Mint',
    tone: '#1f4a2a',
    videoStart: 2.0,
    videoEnd: 2.958,
    weight: 1,
    still: still03,
  },
  {
    id: 'ice',
    title: 'Ice Cubes',
    subtitle: 'Fill the glass all the way. A full glass of ice melts slower than a half-full one.',
    statement: [
      { text: 'Cold.', voice: 'caps' },
      { text: 'crystal clear.', voice: 'italic', indent: 1.2 },
    ],
    backdrop: 'Ice',
    tone: '#1d3a40',
    videoStart: 2.958,
    videoEnd: 4.0,
    weight: 1.05,
    still: still04,
  },
  {
    id: 'pouring',
    title: 'Pouring',
    subtitle: 'Chilled soda water goes in over the ice, so the bubbles survive the trip.',
    statement: [
      { text: 'Let it', voice: 'caps' },
      { text: 'fizz', voice: 'italic', indent: 1.6 },
    ],
    backdrop: 'Fizz',
    tone: '#24403a',
    videoStart: 4.0,
    videoEnd: 5.417,
    weight: 1.3,
    still: still05,
  },
  {
    id: 'muddling',
    title: 'Muddling',
    subtitle: "Press, don't grind. Torn mint turns bitter; bruised mint turns fragrant.",
    statement: [
      { text: 'Press', voice: 'caps' },
      { text: 'gently', voice: 'italic', indent: 1.3 },
    ],
    backdrop: 'Press',
    tone: '#3d3a1f',
    videoStart: 5.417,
    videoEnd: 6.42,
    weight: 1,
    still: still06,
  },
  {
    id: 'close-up',
    title: 'Close Up',
    subtitle: 'Lime juice, sugar and mint oil, pulled together at the bottom of the glass.',
    statement: [
      { text: 'Where lime', voice: 'caps' },
      { text: 'meets mint', voice: 'italic', indent: 1.5 },
    ],
    backdrop: 'Close',
    tone: '#2f4520',
    videoStart: 6.42,
    videoEnd: 7.417,
    weight: 1,
    still: still07,
  },
  {
    id: 'final-reveal',
    title: 'Final Reveal',
    subtitle: 'A lime wheel and a sprig of mint, clapped once between the palms to wake it up.',
    statement: [
      { text: 'Made', voice: 'caps' },
      { text: 'by hand', voice: 'italic', indent: 1.2 },
    ],
    backdrop: 'Serve',
    tone: '#3a3a26',
    videoStart: 7.417,
    videoEnd: 8.8,
    weight: 1.35,
    still: still08,
  },
  {
    id: 'refreshing-moment',
    title: 'The Refreshing Moment',
    subtitle: 'No alcohol, and nothing missing.',
    statement: [
      { text: 'Cool.', voice: 'caps' },
      { text: 'Fresh.', voice: 'caps' },
      { text: 'natural.', voice: 'italic', indent: 1.3 },
    ],
    backdrop: 'Sip',
    tone: '#2e3d24',
    videoStart: 8.8,
    videoEnd: FILM.duration,
    weight: 1.6,
    // Decelerate into the final frame: 8.8s → 10s slows as it lands.
    timeEasing: 'out',
    still: still09,
  },
]

/* =================================================================
   RESOLVED TIMELINE
   Scroll ranges are derived from weights so chapters can be retimed
   by editing one number.
================================================================= */

export interface StoryChapter extends ChapterDefinition {
  index: number
  /** "01" … "09" */
  number: string
  startProgress: number
  endProgress: number
}

const totalWeight =
  CHAPTER_DEFINITIONS.reduce((sum, chapter) => sum + chapter.weight, 0) + STORY_SCROLL.holdWeight

let cursor = 0
export const STORY_CHAPTERS: readonly StoryChapter[] = CHAPTER_DEFINITIONS.map((chapter, index) => {
  const startProgress = cursor / totalWeight
  cursor += chapter.weight
  return {
    ...chapter,
    index,
    number: String(index + 1).padStart(2, '0'),
    startProgress,
    endProgress: cursor / totalWeight,
  }
})

/** Progress at which the last frame is reached and the closing hold begins. */
export const HOLD_START = cursor / totalWeight

/** Height of the scroll track in svh (scrollable distance + one viewport for the sticky stage). */
export const STORY_TRACK_SVH = Math.round(totalWeight * STORY_SCROLL.svhPerWeight + 100)

export const CHAPTER_COUNT = STORY_CHAPTERS.length
