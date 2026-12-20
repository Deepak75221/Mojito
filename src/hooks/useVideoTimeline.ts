import { useEffect, useState, type RefObject } from 'react'
import type { StoryTimeline } from '../lib/story/timeline'
import { clamp, damp } from '../lib/math'

export type VideoStatus = 'loading' | 'ready' | 'error'

interface VideoTimelineOptions {
  src: string
  fps: number
  fallbackDuration: number
  /** Exponential smoothing of film time (per second). 0 disables smoothing. */
  smoothing: number
}

/**
 * Scroll-scrubbed video:
 *
 *   timeline.time ─► smoothed time ─► nearest frame ─► video.currentTime
 *
 * - Loads the file fully into a Blob so every seek is served from memory.
 *   iOS Safari ignores preload="auto"; without this, seeks stall on network.
 * - Quantizes to whole frames and only seeks when the frame actually changes.
 * - Never queues a seek while one is in flight; the next tick retries, so the
 *   newest target always wins and nothing piles up.
 * - The video is never `play()`ed for playback. It's primed once (play+pause)
 *   so iOS will paint seeked frames, then only ever moved via currentTime.
 */
export function useVideoTimeline(
  videoRef: RefObject<HTMLVideoElement | null>,
  timeline: StoryTimeline,
  { src, fps, fallbackDuration, smoothing }: VideoTimelineOptions,
): VideoStatus {
  const [status, setStatus] = useState<VideoStatus>('loading')

  // 1. Load + prime.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const controller = new AbortController()
    let objectUrl: string | null = null

    // React sets `muted` as a property only; iOS autoplay policy reads the attribute.
    video.muted = true
    video.defaultMuted = true
    video.setAttribute('muted', '')
    video.setAttribute('playsinline', '')

    const onLoaded = () => {
      // Prime for iOS (a muted inline play() needs no gesture), then hand
      // control to the scrubber only once the video is paused again.
      const ready = () => {
        video.pause()
        if (!controller.signal.aborted) setStatus('ready')
      }
      try {
        const attempt = video.play()
        if (attempt) attempt.then(ready, ready)
        else ready()
      } catch {
        ready()
      }
    }
    const onError = () => setStatus('error')

    video.addEventListener('loadeddata', onLoaded, { once: true })
    video.addEventListener('error', onError)

    const saveData =
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData ===
      true

    if (saveData) {
      video.src = src
    } else if (src.startsWith('data:')) {
      // Inlined builds: decode locally instead of fetch() (which a CSP may refuse).
      try {
        const [header = '', payload = ''] = src.split(',', 2)
        const type = header.slice(5).split(';')[0] || 'video/mp4'
        const binary = atob(payload)
        const bytes = new Uint8Array(binary.length)
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
        objectUrl = URL.createObjectURL(new Blob([bytes], { type }))
        video.src = objectUrl
      } catch {
        video.src = src
      }
    } else {
      fetch(src, { signal: controller.signal })
        .then((response) => {
          if (!response.ok) throw new Error(`Film request failed: ${response.status}`)
          return response.blob()
        })
        .then((blob) => {
          objectUrl = URL.createObjectURL(blob)
          video.src = objectUrl
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return
          // Fall back to progressive loading straight from the URL.
          console.warn('[film] Blob preload unavailable, streaming instead.', error)
          video.src = src
        })
    }

    return () => {
      controller.abort()
      video.removeEventListener('loadeddata', onLoaded)
      video.removeEventListener('error', onError)
      video.removeAttribute('src')
      video.load()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [videoRef, src])

  // 2. Scrub on the shared ticker.
  useEffect(() => {
    if (status !== 'ready') return
    const video = videoRef.current
    if (!video) return

    const duration =
      Number.isFinite(video.duration) && video.duration > 0 ? video.duration : fallbackDuration
    const lastFrameIndex = Math.max(0, Math.floor(duration * fps) - 1)
    // Seek a quarter-frame into the frame so rounding never lands on the previous one.
    const frameTime = (index: number) => Math.min(index / fps + 0.25 / fps, duration - 0.25 / fps)

    let displayed = Number.NaN
    let shownFrame = -1

    return timeline.subscribe((frame, dt) => {
      const target = clamp(frame.time, 0, duration)
      if (Number.isNaN(displayed) || smoothing <= 0 || dt === 0) {
        displayed = target
      } else {
        displayed += (target - displayed) * damp(smoothing, dt)
        if (Math.abs(target - displayed) < 0.5 / fps) displayed = target
      }

      const index = Math.min(lastFrameIndex, Math.max(0, Math.round(displayed * fps)))
      if (index === shownFrame || video.seeking) return
      shownFrame = index
      video.currentTime = frameTime(index)
    })
  }, [status, videoRef, timeline, fps, fallbackDuration, smoothing])

  return status
}
