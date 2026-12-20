/** Small, allocation-free math helpers used by the scroll engine. */

export const clamp = (value: number, min = 0, max = 1): number =>
  value < min ? min : value > max ? max : value

export const lerp = (from: number, to: number, t: number): number => from + (to - from) * t

/** Maps `value` from [inMin, inMax] to [0, 1], clamped. */
export const progressBetween = (value: number, inMin: number, inMax: number): number =>
  inMax === inMin ? (value >= inMax ? 1 : 0) : clamp((value - inMin) / (inMax - inMin))

/** Frame-rate independent exponential smoothing factor. */
export const damp = (lambda: number, dtSeconds: number): number => 1 - Math.exp(-lambda * dtSeconds)

export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3)
export const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
export const easeOutQuart = (t: number): number => 1 - Math.pow(1 - t, 4)

export type EasingName = 'linear' | 'out' | 'inOut'

export const EASINGS: Record<EasingName, (t: number) => number> = {
  linear: (t) => t,
  out: easeOutCubic,
  inOut: easeInOutCubic,
}
