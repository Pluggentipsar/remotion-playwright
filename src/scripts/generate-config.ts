/**
 * Config Generator — reads a recording manifest and generates
 * a TutorialConfig JSON file for Remotion to consume.
 *
 * Smart defaults:
 * - Long steps (>8s) get speed-up labels
 * - Short steps (<2s) get slowed down for readability
 * - Zoom targets default to center or click coordinates
 * - Output duration scales proportionally with min/max bounds
 *
 * Usage: npm run generate-config recordings/my-tutorial/manifest.json
 */

import * as fs from "fs";
import * as path from "path";
import type { RecordingManifest, SegmentConfig, TutorialConfig } from "../types";

const FPS = 30;
const MIN_OUTPUT_SECONDS = 3;
const MAX_OUTPUT_SECONDS = 5;
const SPEED_LABEL_THRESHOLD = 2.5; // show speed label when playback rate > this

function generateSegmentConfig(
  step: RecordingManifest["steps"][number],
  viewportWidth: number,
  viewportHeight: number
): SegmentConfig {
  const sourceDurationS = step.durationMs / 1000;

  // Compute output duration: proportional, but clamped between min and max
  let outputSeconds: number;
  if (sourceDurationS <= MIN_OUTPUT_SECONDS) {
    outputSeconds = MIN_OUTPUT_SECONDS; // slow down short steps
  } else if (sourceDurationS <= MAX_OUTPUT_SECONDS) {
    outputSeconds = sourceDurationS; // keep as-is for medium steps
  } else {
    // Long steps: compress, but give at least MIN
    outputSeconds = Math.max(
      MIN_OUTPUT_SECONDS,
      Math.min(MAX_OUTPUT_SECONDS, sourceDurationS * 0.3)
    );
  }

  const outputFrames = Math.round(outputSeconds * FPS);
  const playbackRate = sourceDurationS / outputSeconds;

  // Zoom: gentle zoom toward click point, or center
  let zoom = { scale: 1.0, originX: viewportWidth / 2, originY: viewportHeight / 2 };
  if (step.clickCoordinates) {
    // Zoom slightly toward click area, but keep within viewport center range
    const cx = Math.max(viewportWidth * 0.2, Math.min(viewportWidth * 0.8, step.clickCoordinates.x));
    const cy = Math.max(viewportHeight * 0.2, Math.min(viewportHeight * 0.8, step.clickCoordinates.y));
    zoom = { scale: 1.1, originX: cx, originY: cy };
  }

  // Speed label for fast segments
  const speedLabel = playbackRate >= SPEED_LABEL_THRESHOLD
    ? `${Math.round(playbackRate)}x`
    : undefined;

  // Clamp click coordinates to viewport for overlay positioning
  let clickCoordinates = step.clickCoordinates;
  if (clickCoordinates) {
    clickCoordinates = {
      x: Math.max(0, Math.min(viewportWidth, clickCoordinates.x)),
      y: Math.max(0, Math.min(viewportHeight, clickCoordinates.y)),
    };
  }

  return {
    stepIndex: step.stepIndex,
    label: step.label,
    description: step.description,
    sourceStartMs: step.startMs,
    sourceEndMs: step.endMs,
    outputDurationFrames: outputFrames,
    zoom,
    speedLabel,
    clickCoordinates,
    callout: step.callout,
  };
}

function generateConfig(manifestPath: string): TutorialConfig {
  const raw = fs.readFileSync(manifestPath, "utf-8");
  const manifest: RecordingManifest = JSON.parse(raw);

  const viewportWidth = 1280; // recording viewport
  const viewportHeight = 720;

  const segments = manifest.steps.map((step) =>
    generateSegmentConfig(step, viewportWidth, viewportHeight)
  );

  // Copy video to public/ for Remotion
  const videoSrc = manifest.videoFile;
  const publicVideoPath = path.join("public", "recordings", `${manifest.tutorialId}.webm`);
  fs.mkdirSync(path.dirname(publicVideoPath), { recursive: true });
  if (fs.existsSync(videoSrc)) {
    fs.copyFileSync(videoSrc, publicVideoPath);
    console.log(`📁 Video copied to ${publicVideoPath}`);
  }

  return {
    title: manifest.title,
    subtitle: manifest.subtitle,
    videoSrc: `recordings/${manifest.tutorialId}.webm`,
    segments,
    fps: FPS,
    stepSlideFrames: 40,
    introFrames: 90,
    outroFrames: 90,
  };
}

// CLI
const manifestFile = process.argv[2];
if (!manifestFile) {
  console.error("Usage: npm run generate-config <manifest.json>");
  console.error("Example: npm run generate-config recordings/my-tutorial/manifest.json");
  process.exit(1);
}

const config = generateConfig(manifestFile);
const outPath = path.join("src", "tutorial", "config.generated.json");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(config, null, 2));

const totalVideoFrames = config.segments.reduce(
  (sum, seg) => sum + config.stepSlideFrames + seg.outputDurationFrames,
  0
);
const totalFrames = config.introFrames + totalVideoFrames + config.outroFrames;

console.log(`\n✅ Config generated: ${outPath}`);
console.log(`   ${config.segments.length} segments`);
console.log(`   Duration: ${(totalFrames / config.fps).toFixed(1)}s (${totalFrames} frames)`);
console.log(`\n   Run 'npm run dev' to preview in Remotion Studio.\n`);
