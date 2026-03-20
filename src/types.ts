/**
 * Shared types for the tutorial video pipeline.
 */

// --- Tutorial script (input JSON) ---

export interface TutorialStep {
  id: string;
  action: "navigate" | "click" | "type" | "press" | "scroll" | "wait" | "screenshot";
  url?: string;
  selector?: string;
  text?: string;
  key?: string;
  typeDelay?: number;
  scrollY?: number;
  duration?: number;
  label: string;
  description?: string;
  callout?: { text: string; position: "above" | "below" | "left" | "right" };
  waitAfter?: number;
}

export interface TutorialScript {
  id: string;
  title: string;
  subtitle?: string;
  fps: number;
  width: number;
  height: number;
  viewport: { width: number; height: number };
  steps: TutorialStep[];
}

// --- Recording manifest (output of recorder) ---

export interface StepRecording {
  stepId: string;
  stepIndex: number;
  label: string;
  description?: string;
  callout?: { text: string; position: "above" | "below" | "left" | "right" };
  screenshot: string;
  clickCoordinates?: { x: number; y: number };
  startMs: number;
  endMs: number;
  durationMs: number;
}

export interface RecordingManifest {
  tutorialId: string;
  title: string;
  subtitle?: string;
  fps: number;
  width: number;
  height: number;
  recordedAt: string;
  videoFile: string;
  steps: StepRecording[];
  totalDurationMs: number;
}

// --- Segment config (Remotion composition config) ---

export interface ZoomTarget {
  scale: number;
  originX: number;
  originY: number;
}

export interface SegmentConfig {
  stepIndex: number;
  label: string;
  description?: string;
  sourceStartMs: number;
  sourceEndMs: number;
  outputDurationFrames: number;
  zoom: ZoomTarget;
  speedLabel?: string;
  clickCoordinates?: { x: number; y: number };
  callout?: { text: string; position: "above" | "below" | "left" | "right" };
}

export interface TutorialConfig {
  title: string;
  subtitle?: string;
  videoSrc: string;
  segments: SegmentConfig[];
  fps: number;
  stepSlideFrames: number;
  introFrames: number;
  outroFrames: number;
}
