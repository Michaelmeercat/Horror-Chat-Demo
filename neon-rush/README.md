# 🏁 NEON RUSH

A 3D synthwave endless hover-racer for mobile (and desktop). Built entirely from
scratch — custom WebGL engine, procedural WebAudio soundtrack and SFX, zero
dependencies, zero asset files. Just open `index.html` and play.

## How to play

Dodge walls, jump barriers, slide under bars. Grab gems, chain streaks, ride
power-ups, and outrun an ever-faster grid. One hit and you're wrecked — unless
you're shielded, boosting, or willing to spend gems on a revive.

| Action | Touch | Keyboard |
| --- | --- | --- |
| Change lane | Swipe left / right | ← → or A D |
| Jump | Swipe up | ↑ / W / Space |
| Slide (or fast-fall) | Swipe down | ↓ / S |
| Pause | ⏸ button | P / Esc |
| Mute | 🔊 button | M |

## Features

- **Custom 3D engine** — hand-rolled mat4 math, flat-shaded fog-lit WebGL
  renderer, procedural synthwave sky (striped sun, twinkling stars), scrolling
  neon grid, parallax skyline.
- **Trick scoring** — near-miss "CLOSE!", jump-over "AIR!", slide-under
  "SLICK!" bonuses; gem streaks; distance multiplier up to x5 (x10 boosted).
- **Power-ups** — 🧲 magnet, 🛡️ shield, ⚡ boost (smash through anything).
- **Worlds** — the sky, fog, and grid shift through four color moods as you
  travel.
- **Meta progression** — banked gems persist; buy 5 unlockable ships; revive
  mid-run for 100 gems (once per run).
- **Procedural audio** — 132 BPM synthwave loop and all SFX synthesized live
  with WebAudio. No audio files.
- **Mobile-first** — swipe controls, haptics, safe-area insets, pauses when
  backgrounded, capped DPR for battery.

## Run it

No build step. Open `neon-rush/index.html` in any modern browser, or serve the
folder statically (e.g. `npx http-server neon-rush`). Add it to your phone's
home screen for fullscreen play.
