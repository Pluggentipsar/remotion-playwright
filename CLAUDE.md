# Remotion + Playwright — Tutorial Video Pipeline

## What This Is

An automated pipeline for creating polished tutorial/instructional videos:
1. **Write a script** (JSON) describing browser steps (navigate, click, type, etc.)
2. **Record** — Playwright opens a real browser and records video
3. **Generate config** — auto-creates segment timing, zoom, and speed settings
4. **Preview & render** — Remotion composes the video with animated overlays

## Commands

- `npm run record <script.json>` — Record a tutorial (e.g. `npm run record tutorials/example-google-search.json`)
- `npm run generate-config <manifest.json>` — Generate Remotion config from recording (e.g. `npm run generate-config recordings/google-search-tutorial/manifest.json`)
- `npm run dev` — Open Remotion Studio to preview
- `npm run build` — Render final MP4 to `out/tutorial.mp4`

## Workflow

```
1. Create tutorials/my-tutorial.json
2. npm run record tutorials/my-tutorial.json
3. npm run generate-config recordings/my-tutorial/manifest.json
4. npm run dev   (preview)
5. npm run build (render MP4)
```

After generate-config, you can manually edit `src/tutorial/config.generated.json` to fine-tune:
- `outputDurationFrames` per segment (make steps longer/shorter)
- `zoom` scale and origin per segment
- `speedLabel` to show/hide fast-forward indicators
- `title` and `subtitle` for intro screen

## Project Structure

```
src/
  index.ts                — Entry point
  Root.tsx                 — Composition registry (reads config.generated.json)
  types.ts                — Shared TypeScript types
  tutorial/
    TutorialVideo.tsx      — Main composition (intro → step slides → video → outro)
    TutorialIntro.tsx      — Animated intro title card
    TutorialOutro.tsx      — Outro with checkmark + summary
    StepSlide.tsx          — Animated title card shown before each step
    StepIndicator.tsx      — "Steg 1/5" badge + progress bar overlay
    CursorHighlight.tsx    — Animated click dot with ripple effect
    Callout.tsx            — Annotation bubble pointing at elements
    DescriptionBox.tsx     — Bottom text description bar
    SpeedIndicator.tsx     — "6x ▶▶" fast-forward badge
    config.generated.json  — Auto-generated (by generate-config script)
  scripts/
    record.ts              — Playwright recorder
    generate-config.ts     — Manifest → config generator
  components/
    Particles.tsx          — Floating particle background
    GlowOrb.tsx            — Ambient glow effect
tutorials/                 — Tutorial script JSON files (input)
recordings/                — Recorded video + manifests (gitignored)
public/recordings/         — Video files for Remotion (copied by generate-config)
out/                       — Rendered output (gitignored)
```

## Tutorial Script Format

JSON file in `tutorials/` with this structure:

```json
{
  "id": "unique-id",
  "title": "Video Title",
  "subtitle": "Optional subtitle",
  "fps": 30,
  "width": 1920,
  "height": 1080,
  "viewport": { "width": 1280, "height": 720 },
  "steps": [
    {
      "id": "step-id",
      "action": "navigate|click|type|press|scroll|wait",
      "url": "https://...",
      "selector": "CSS selector or text=Text",
      "text": "text to type",
      "key": "Enter",
      "typeDelay": 80,
      "label": "Step label (shown in video)",
      "description": "Longer description (shown in bottom bar)",
      "callout": { "text": "Callout text", "position": "above|below|left|right" },
      "waitAfter": 1500
    }
  ]
}
```

## Remotion Rules — MUST FOLLOW

- **ALL animations MUST be driven by `useCurrentFrame()`** — never CSS transitions or setTimeout
- Components must be **pure functions of frame number**
- Use `interpolate()` with `extrapolateRight: "clamp"` and `extrapolateLeft: "clamp"`
- Use `spring()` for organic motion
- Use `<OffthreadVideo>` for video playback (not HTML5 video)
- Use `staticFile()` for assets in `public/`
- Use Remotion's `random()` (seeded) instead of `Math.random()`
- Use `<Img>` instead of `<img>` (waits for load)

## Design System

- **Colors:** Purple `#8b5cf6`, dark bg `#0f0c29`, amber accent `#f59e0b`, green `#22c55e`
- **Font:** Inter (loaded via @remotion/google-fonts)
- **Animations:** Spring-based enter/exit on all overlays
- **Video:** 1920x1080 @ 30fps, recorded at 1280x720 viewport scaled 1.5x
