/**
 * Tutorial Recorder — Playwright-based screen recorder.
 *
 * Records a single continuous video of the entire tutorial,
 * plus per-step screenshots and timing metadata.
 *
 * Usage: npm run record tutorials/my-tutorial.json
 */

import { chromium, type Page } from "playwright";
import * as fs from "fs";
import * as path from "path";
import type { TutorialScript, TutorialStep, RecordingManifest, StepRecording } from "../types";

function resolveLocator(page: Page, selector: string) {
  if (selector.startsWith("text=")) {
    return page.getByText(selector.slice(5)).first();
  }
  return page.locator(selector).first();
}

async function executeStep(
  page: Page,
  step: TutorialStep
): Promise<{ clickCoords?: { x: number; y: number } }> {
  const result: { clickCoords?: { x: number; y: number } } = {};

  switch (step.action) {
    case "navigate":
      await page.goto(step.url!, { waitUntil: "domcontentloaded" });
      break;

    case "click": {
      const el = resolveLocator(page, step.selector!);
      await el.waitFor({ state: "visible", timeout: 8000 });
      const box = await el.boundingBox();
      if (box) {
        result.clickCoords = {
          x: Math.round(box.x + box.width / 2),
          y: Math.round(box.y + box.height / 2),
        };
      }
      await el.click();
      break;
    }

    case "type": {
      const el = resolveLocator(page, step.selector!);
      await el.waitFor({ state: "visible", timeout: 8000 });
      await el.fill("");
      await el.pressSequentially(step.text!, { delay: step.typeDelay ?? 60 });
      break;
    }

    case "press":
      await page.keyboard.press(step.key!);
      break;

    case "scroll":
      await page.mouse.wheel(0, step.scrollY ?? 300);
      break;

    case "wait":
      await page.waitForTimeout(step.duration ?? 1000);
      break;

    case "screenshot":
      await page.waitForTimeout(500);
      break;
  }

  if (step.waitAfter) {
    await page.waitForTimeout(step.waitAfter);
  }

  return result;
}

async function recordTutorial(scriptPath: string) {
  const raw = fs.readFileSync(scriptPath, "utf-8");
  const script: TutorialScript = JSON.parse(raw);

  const outDir = path.join("recordings", script.id);
  fs.mkdirSync(outDir, { recursive: true });

  console.log(`\n🎬 Recording tutorial: ${script.title}`);
  console.log(`   ${script.steps.length} steps → ${outDir}/\n`);

  const browser = await chromium.launch({
    headless: false,
    channel: "chrome",
  });
  const context = await browser.newContext({
    viewport: script.viewport,
    recordVideo: { dir: outDir, size: script.viewport },
  });

  const page = await context.newPage();

  const manifest: RecordingManifest = {
    tutorialId: script.id,
    title: script.title,
    subtitle: script.subtitle,
    fps: script.fps,
    width: script.width,
    height: script.height,
    recordedAt: new Date().toISOString(),
    videoFile: "",
    steps: [],
    totalDurationMs: 0,
  };

  const globalStart = Date.now();

  for (let i = 0; i < script.steps.length; i++) {
    const step = script.steps[i];
    console.log(`  ⏺  Step ${i + 1}/${script.steps.length}: ${step.label}`);

    const stepStart = Date.now() - globalStart;

    let result: { clickCoords?: { x: number; y: number } } = {};
    try {
      result = await executeStep(page, step);
    } catch (err) {
      console.warn(`     ⚠️  Step failed: ${(err as Error).message}`);
      console.warn(`     Continuing to next step...`);
      await page.waitForTimeout(1000);
    }

    const screenshotFile = path.join(outDir, `step-${i}.png`);
    await page.screenshot({ path: screenshotFile });

    const stepEnd = Date.now() - globalStart;

    manifest.steps.push({
      stepId: step.id,
      stepIndex: i,
      label: step.label,
      description: step.description,
      callout: step.callout,
      screenshot: screenshotFile,
      clickCoordinates: result.clickCoords,
      startMs: stepStart,
      endMs: stepEnd,
      durationMs: stepEnd - stepStart,
    });

    console.log(`     ✅ ${stepEnd - stepStart}ms (${stepStart}ms → ${stepEnd}ms)`);
  }

  manifest.totalDurationMs = Date.now() - globalStart;

  const videoPath = await page.video()?.path();
  await context.close();
  await browser.close();

  if (videoPath && fs.existsSync(videoPath)) {
    const finalVideoPath = path.join(outDir, "tutorial.webm");
    fs.renameSync(videoPath, finalVideoPath);
    manifest.videoFile = finalVideoPath;
    console.log(`\n🎥 Video saved: ${finalVideoPath}`);
  }

  const manifestPath = path.join(outDir, "manifest.json");
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`📋 Manifest saved: ${manifestPath}`);
  console.log(`⏱  Total recording time: ${(manifest.totalDurationMs / 1000).toFixed(1)}s\n`);

  return manifest;
}

const scriptFile = process.argv[2];
if (!scriptFile) {
  console.error("Usage: npm run record <tutorial-script.json>");
  console.error("Example: npm run record tutorials/example.json");
  process.exit(1);
}

recordTutorial(scriptFile).catch((err) => {
  console.error("Recording failed:", err);
  process.exit(1);
});
