#!/usr/bin/env python3
"""
Prepares the cinematic film for scroll-scrubbing.

  python3 scripts/prepare-film.py path/to/original.mp4

Requires ffmpeg on PATH, plus numpy and opencv-python-headless.

What it does, and why:
  1. Removes the garbled burned-in text ("01 | fio 02") in the top-left,
     shot by shot. ffmpeg `delogo` (border interpolation) for shots on soft
     bokeh, a feathered blur for the busy mint shot, untouched elsewhere.
     Time ranges come from the measured cuts. Re-check them if the film changes.
  2. Re-encodes ALL-INTRA (every frame a keyframe, no B-frames). The source had
     5 keyframes in 240 frames, so each seek had to decode up to ~2 s of video.
  3. Drops the audio track and adds +faststart.
  4. Writes the poster frame.
"""
import subprocess, sys
import numpy as np, cv2

SRC = sys.argv[1] if len(sys.argv) > 1 else 'mojito-cinematic.mp4'
OUT = 'public/assets/video/mojito-cinematic.mp4'
POSTER = 'public/assets/video/mojito-poster.webp'
W, H, FPS = 720, 1280, 24

DELOGO = ("delogo=x=16:y=66:w=330:h=150:enable='lt(t,2.0)',"        # limes, slicing
          "delogo=x=16:y=66:w=314:h=146:enable='between(t,3.99,5.40)',"  # pouring
          "delogo=x=16:y=66:w=330:h=168:enable='gte(t,7.40)'")     # final glass
MINT_SHOT = (2.0, 2.96)  # feathered blur instead of delogo

dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', SRC, '-vf', DELOGO,
                        '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24',
                        '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-an',
                        '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-g', '1', '-bf', '0',
                        '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', OUT],
                       stdin=subprocess.PIPE)
mask = np.zeros((H, W), np.float32)
cv2.rectangle(mask, (0, 40), (360, 250), 1, -1)
mask = cv2.GaussianBlur(mask, (0, 0), 28)[..., None]

i = 0
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3:
        break
    frame = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    if MINT_SHOT[0] <= i / FPS < MINT_SHOT[1]:
        blurred = cv2.GaussianBlur(frame, (0, 0), 22)
        frame = (blurred * mask + frame * (1 - mask)).astype(np.uint8)
    enc.stdin.write(np.ascontiguousarray(frame).tobytes())
    i += 1
enc.stdin.close(); enc.wait()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT, '-frames:v', '1',
                '-c:v', 'libwebp', '-quality', '72', POSTER], check=True)
print(f'{i} frames -> {OUT}')
