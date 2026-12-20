# Virgin Mojito — scroll-scrubbed cinematic site

React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · Lenis. Frontend only.
One runtime dependency beyond React: `lenis`.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build
npm run lint      # oxlint
```

## How it works

```
wheel / touch
   │
   ▼
LenisProvider ── the ONE Lenis instance and the ONE requestAnimationFrame loop
   │  scrollY, dt (per frame, to subscribers)
   ▼
useStoryTimeline(section) ── rawProgress → progress (0–1) → film time, chapter, hold
   │  mutable frame object, no React state
   ├─► useVideoTimeline   smoothed time → nearest frame → video.currentTime
   ├─► StoryTypography    per-line transforms written to the DOM
   ├─► BackdropWord       giant word behind the film
   ├─► StoryProgress      segment fills + timecode
   ├─► FinalReveal        closing hold: title, line, actions
   └─► useActiveChapter   React state, changes only at chapter boundaries
```

Nothing re-renders per frame. High-frequency values go straight to `style.transform`
and `opacity`, and unchanged values are skipped.

## Editing the story

Everything lives in `src/config/story.ts`:

- `videoStart` / `videoEnd`: the slice of footage each chapter maps to. The current values
  are the **measured cuts** in the film.
- `weight`: relative scroll length. Scroll ranges (`startProgress` / `endProgress`) are
  derived from it, so retiming a chapter means changing one number.
- `timeEasing: 'out'` on chapter 09 decelerates into the final frame.
- `STORY_SCROLL.holdWeight`: how long the final frame rests while the reveal plays.
- `STORY_SCROLL.svhPerWeight`: overall pace.

Because the mapping is per chapter, 25% scroll is **not** 2.5 s. Each chapter plays its own
shot at its own pace. Measured at 1440×900: 0% → 0.00 s, 25% → 3.01 s, 50% → 6.18 s,
75% → 9.55 s, and from 84.4% the final frame (239/240) holds through 100%.

### Storyboard vs. film

The supplied storyboard lists Muddling (05) before Pouring (06). **The film shows the pour first**
(4.00–5.42 s), then the muddle (5.42–7.42 s), and has no separate close-up shot. The scroll is
bound to the film, so chapter order follows the film, and "07 Close Up" uses the tight second half
of the muddling shot. The original storyboards are in `docs/`.

## Assets

| File | Notes |
|---|---|
| `public/assets/video/mojito-cinematic.mp4` | 720×1280, 24 fps, **all-intra** (240/240 keyframes), no audio, faststart, 5.8 MB |
| `public/assets/video/mojito-poster.webp` | first frame, preloaded |
| `src/assets/images/mojito-glass-{640,1100}.webp` | hero photo, graded to match the film |
| `src/assets/images/stills/chapter-0N.webp` | film stills (reduced motion + ingredients) |
| `src/assets/fonts/*` | Archivo (width axis) and Bodoni Moda, self-hosted, SIL OFL |

The source film had 5 keyframes, B-frames, an audio track, and garbled burned-in text in the
top-left. `scripts/prepare-film.py` reproduces the cleaned all-intra encode from the original;
`scripts/extract-stills.sh` regenerates the stills. The ingredient/detail/transparent/branding
folders in the asset pack were empty, so ingredient visuals use stills from the film. No images
were invented.

## Video scrubbing details (`src/hooks/useVideoTimeline.ts`)

- The file is fetched into a Blob, so seeks are served from memory. iOS Safari ignores
  `preload="auto"`. If `Save-Data` is on or the fetch fails, it streams from the URL instead.
- It is primed once (muted inline `play()` then `pause()`) so iOS paints seeked frames. It is
  never played for playback.
- Time is quantized to whole frames, a seek is only issued when the frame changes, and never
  while one is in flight. The next tick retries, so the newest target wins.
- `muted` and `playsinline` are set as **attributes** (React only sets `muted` as a property).
- If the video errors, the active chapter's still is shown instead.

## Responsive strategy

Fluid `clamp()` type and spacing tokens in `src/index.css` (`@theme`). There is one layout
switch at `lg` (1024px), because the composition genuinely changes there:

- **Below 1024:** full-bleed 9:16 film (it matches a phone), statement and chapter info at the
  bottom over a scrim, segmented progress under the navigation. During the final hold the film
  pulls back 16% so the title has room above the glass.
- **1024 and up:** centred portrait film column with dissolved edges, statement and chapter in
  the left column, rail and timecode on the right, oversized word drifting behind the film.

Validated at 320, 375, 425, 768, 1024, 1280 and 1440: no scroll overflow and no text outside the
viewport.

## Accessibility

- `prefers-reduced-motion`: no Lenis, no scrubbing. `StaticStory` shows the nine chapters as
  stills with text, and all CSS animation collapses to 1 ms.
- Animated statement text is `aria-hidden`; an `sr-only` ordered list carries the chapters.
- The chapter rail is a `<nav>` of buttons with `aria-current="step"`.
- Final-reveal actions are `inert` until they are visible.
- The mobile menu is a modal dialog: focus trap, Esc to close, focus returned, scroll locked.
- Skip link, visible `:focus-visible` ring, real alt text.

## Performance notes

Headless Chromium, software compositing, scrolling through the film:

| Run | p50 | p95 | Long tasks |
|---|---|---|---|
| Desktop 1440, wheel + Lenis | 16.7 ms | 16.8 ms | 0 |
| Phone 375, CPU ×4 | 16.7 ms | 33.3 ms | 0 |
| Desktop 1440, wheel, CPU ×4 | 16.7 ms | 50 ms | 3 (at chapter changes) |

Lessons learned:

- Do not transition `background-color` under `mask-image` on a full-viewport layer. It
  repainted every frame and tripled frame time. The chapter tint now crossfades pre-painted
  layers by opacity.
- Tailwind v4 `translate-*` utilities use the CSS `translate` property, which **composes** with
  `transform`. Elements whose transform is set from JS must not also use those utilities.
- Mobile Chrome sizes the layout viewport to overflowing *text* even under `overflow-x: clip`.
  Long display words must fit at 320px (the display scale is tuned for "INGREDIENTS.").

## Integrating into an existing project

This was built standalone because no existing project was supplied. To merge:

1. Copy `src/lib/`, `src/hooks/`, `src/config/story.ts`, `src/components/cinematic/`,
   `public/assets/video/` and `src/assets/`.
2. Wrap your app once in `<LenisProvider smooth={!reducedMotion}>`. **Remove any other smooth
   scroll library or other Lenis instance**; two scroll systems will fight each other.
3. Tailwind v3 projects: move the `@theme` tokens into `tailwind.config` (`colors`,
   `fontFamily`, `fontSize`) and the `@utility` blocks into a plugin or `@layer utilities`.
4. Routers: anchor links use `engine.scrollTo('#id')`. If your router intercepts hash links,
   keep that call.
5. Anything else that uses `requestAnimationFrame` for scroll effects should call
   `useScrollEngine().subscribe` instead of starting its own loop.

## Not verified here

- **Safari (macOS/iOS) and real devices.** The iOS-specific handling is implemented but could
  not be run in this environment. Check: first frame paints before any scroll, scrubbing on
  touch, and the address-bar resize (the stage uses `svh`).
- Headless tests decoded a VP9 copy of the film, because open-source Chromium lacks H.264. The
  shipped MP4 is H.264 High.
