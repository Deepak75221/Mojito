# Mojito Cinematic Website — Asset Pack

This package is prepared for the React + TypeScript + Tailwind CSS + Lenis
scroll-controlled cinematic Mojito website.

## Core assets

- `video/mojito-cinematic.mp4`
  Main 10-second cinematic video. This is the primary scroll-controlled asset.

- `hero/mojito-hero-source.jpg`
  Original Mojito product/reference image for hero, final reveal, or visual reference.

- `storyboard/mojito-cinematic-storyboard.png`
  Master storyboard for the 9 cinematic chapters.

- `storyboard/mojito-video-frames.png`
  Video frame reference sheet.

## Planned website asset roles

VIDEO
  -> Scroll-controlled cinematic timeline
  -> 0–10 second video scrub

HERO IMAGE
  -> Hero/final reveal support
  -> Product background or static fallback

STORYBOARD
  -> Chapter timing and typography reference

INGREDIENTS
  -> Lime / mint / ice / sparkling water images can be added here later

DETAILS
  -> Bubbles / droplets / splash / texture assets can be added here later

TRANSPARENT
  -> Isolated PNG/WebP assets for layered scroll animations

BRANDING
  -> Logo, favicon and brand fonts

## Recommended React asset imports

Keep large video files in `public/assets/video/` if you want direct URL access,
or import them through Vite depending on your project structure.

Example:

const videoSrc = "/assets/video/mojito-cinematic.mp4";

## Important

The video is the backbone of the experience. Additional images should be used
as supporting cinematic layers rather than replacing the main video timeline.
