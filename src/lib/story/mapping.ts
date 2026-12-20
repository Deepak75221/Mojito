import { EASINGS, clamp } from '../math'
import { HOLD_START, STORY_CHAPTERS, type StoryChapter } from '../../config/story'

/** Index of the chapter containing `progress` (clamped to the first/last chapter). */
export function chapterIndexAt(progress: number): number {
  if (progress >= HOLD_START) return STORY_CHAPTERS.length - 1
  for (let i = STORY_CHAPTERS.length - 1; i >= 0; i--) {
    if (progress >= STORY_CHAPTERS[i]!.startProgress) return i
  }
  return 0
}

/** Unclamped local progress inside a chapter (negative before it, >1 after it). */
export function chapterLocal(chapter: StoryChapter, progress: number): number {
  return (progress - chapter.startProgress) / (chapter.endProgress - chapter.startProgress)
}

/**
 * Piecewise mapping: section progress (0→1) → film time in seconds.
 * Each chapter maps its own scroll range onto its own slice of footage, so a
 * chapter with more weight plays its shot more slowly. After HOLD_START the
 * final frame is held.
 */
export function progressToTime(progress: number): number {
  const p = clamp(progress)
  const last = STORY_CHAPTERS[STORY_CHAPTERS.length - 1]!
  if (p >= HOLD_START) return last.videoEnd
  const chapter = STORY_CHAPTERS[chapterIndexAt(p)]!
  const local = clamp(chapterLocal(chapter, p))
  const eased = EASINGS[chapter.timeEasing ?? 'linear'](local)
  return chapter.videoStart + (chapter.videoEnd - chapter.videoStart) * eased
}
