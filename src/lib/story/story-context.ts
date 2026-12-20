import { createContext, useContext } from 'react'
import type { StoryTimeline } from './timeline'

export const StoryTimelineContext = createContext<StoryTimeline | null>(null)

export function useStoryTimelineContext(): StoryTimeline {
  const timeline = useContext(StoryTimelineContext)
  if (!timeline) throw new Error('Story components must be rendered inside <CinematicStory>')
  return timeline
}
