# Remotion + Playwright Tutorial Video Pipeline

Create polished tutorial videos automatically. Playwright records your browser, Remotion adds professional overlays, transitions, and renders the final video.

## Features

- **Playwright recorder** — Define steps in JSON, get a browser recording
- **Smart speed control** — Long steps auto-compress, short steps slow down
- **Animated overlays** — Step indicators, callout bubbles, cursor highlights, descriptions
- **Step title cards** — Animated slides between each step
- **Intro/outro** — Professional title and summary screens
- **Zoom effects** — Smooth camera moves toward click targets
- **Fully configurable** — Edit the generated config to fine-tune everything

## Quick Start

```bash
# Install
npm install
npx playwright install chromium

# 1. Record a tutorial
npm run record tutorials/example-google-search.json

# 2. Generate Remotion config from the recording
npm run generate-config recordings/google-search-tutorial/manifest.json

# 3. Preview in Remotion Studio
npm run dev

# 4. Render to MP4
npm run build
```

## How It Works

```
tutorials/my-tutorial.json    →  npm run record         →  recordings/my-tutorial/
                                                              ├── tutorial.webm
                                                              ├── manifest.json
                                                              └── step-*.png

recordings/.../manifest.json  →  npm run generate-config →  src/tutorial/config.generated.json
                                                              + public/recordings/my-tutorial.webm

config.generated.json         →  npm run dev / build     →  out/tutorial.mp4
```

## Writing Tutorial Scripts

Create a JSON file in `tutorials/`:

```json
{
  "id": "my-tutorial",
  "title": "How to Use MyApp",
  "subtitle": "A step-by-step guide",
  "fps": 30,
  "width": 1920,
  "height": 1080,
  "viewport": { "width": 1280, "height": 720 },
  "steps": [
    {
      "id": "open-app",
      "action": "navigate",
      "url": "https://myapp.com",
      "label": "Open the app",
      "description": "Navigate to myapp.com",
      "waitAfter": 2000
    },
    {
      "id": "click-button",
      "action": "click",
      "selector": "button.primary",
      "label": "Click the button",
      "callout": { "text": "Click here!", "position": "above" },
      "waitAfter": 1000
    }
  ]
}
```

### Available Actions

| Action | Required Fields | Description |
|--------|----------------|-------------|
| `navigate` | `url` | Go to a URL |
| `click` | `selector` | Click an element |
| `type` | `selector`, `text` | Type text (with optional `typeDelay`) |
| `press` | `key` | Press a keyboard key |
| `scroll` | — | Scroll down (optional `scrollY`) |
| `wait` | — | Pause (optional `duration` ms) |

### Selectors

- CSS selectors: `button.primary`, `#my-id`, `input[name='q']`
- Text selectors: `text=Submit` (Playwright's text matching)

## Fine-Tuning

After `npm run generate-config`, edit `src/tutorial/config.generated.json`:

- **`outputDurationFrames`** — How long each step shows (30 frames = 1 second)
- **`zoom.scale`** — Zoom level (1.0 = no zoom, 1.2 = slight zoom)
- **`zoom.originX/Y`** — Where to zoom toward (viewport coordinates)
- **`speedLabel`** — Set to `"6x"` to show speed indicator, or remove to hide
- **`title`/`subtitle`** — Intro screen text
- **`stepSlideFrames`** — Duration of step title cards (default: 40 = 1.3s)

## Tech Stack

- [Remotion](https://remotion.dev) — React-based programmatic video
- [Playwright](https://playwright.dev) — Browser automation + recording
- TypeScript

## License

MIT
