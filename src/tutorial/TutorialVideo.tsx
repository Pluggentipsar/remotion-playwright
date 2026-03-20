import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Particles } from "../components/Particles";
import { StepIndicator } from "./StepIndicator";
import { CursorHighlight } from "./CursorHighlight";
import { Callout } from "./Callout";
import { DescriptionBox } from "./DescriptionBox";
import { SpeedIndicator } from "./SpeedIndicator";
import { StepSlide } from "./StepSlide";
import { TutorialIntro } from "./TutorialIntro";
import { TutorialOutro } from "./TutorialOutro";
import type { TutorialConfig, SegmentConfig, ZoomTarget } from "../types";

// --- Config-driven helpers ---

function getSegmentOutputStart(
  segments: SegmentConfig[],
  index: number,
  stepSlideFrames: number
): number {
  let offset = 0;
  for (let i = 0; i < index; i++) {
    offset += stepSlideFrames + segments[i].outputDurationFrames;
  }
  return offset + stepSlideFrames; // video starts after its slide
}

function getStepSlideStart(
  segments: SegmentConfig[],
  index: number,
  stepSlideFrames: number
): number {
  let offset = 0;
  for (let i = 0; i < index; i++) {
    offset += stepSlideFrames + segments[i].outputDurationFrames;
  }
  return offset;
}

function getTotalVideoFrames(
  segments: SegmentConfig[],
  stepSlideFrames: number
): number {
  return segments.reduce(
    (sum, seg) => sum + stepSlideFrames + seg.outputDurationFrames,
    0
  );
}

export function getTotalCompositionFrames(config: TutorialConfig): number {
  return (
    config.introFrames +
    getTotalVideoFrames(config.segments, config.stepSlideFrames) +
    config.outroFrames
  );
}

function getPlaybackRate(seg: SegmentConfig, fps: number): number {
  const sourceDurationS = (seg.sourceEndMs - seg.sourceStartMs) / 1000;
  const outputDurationS = seg.outputDurationFrames / fps;
  return sourceDurationS / outputDurationS;
}

// --- Zoom ---

function getZoomTransform(
  zoom: ZoomTarget,
  compW: number,
  compH: number,
  vpW: number,
  vpH: number,
  baseScale: number
) {
  const videoW = vpW * baseScale;
  const videoH = vpH * baseScale;
  const videoLeft = (compW - videoW) / 2;
  const videoTop = (compH - videoH) / 2;
  const targetX = videoLeft + (zoom.originX / vpW) * videoW;
  const targetY = videoTop + (zoom.originY / vpH) * videoH;
  const centerX = compW / 2;
  const centerY = compH / 2;
  const translateX = ((centerX - targetX) * (zoom.scale - 1)) / zoom.scale;
  const translateY = ((centerY - targetY) * (zoom.scale - 1)) / zoom.scale;
  return { scale: zoom.scale, translateX, translateY };
}

function lerpZoom(
  from: ReturnType<typeof getZoomTransform>,
  to: ReturnType<typeof getZoomTransform>,
  t: number
) {
  return {
    scale: from.scale + (to.scale - from.scale) * t,
    translateX: from.translateX + (to.translateX - from.translateX) * t,
    translateY: from.translateY + (to.translateY - from.translateY) * t,
  };
}

// --- Constants ---

const VP_W = 1280;
const VP_H = 720;
const BASE_SCALE = 1.5;

// --- Components ---

export interface TutorialProps {
  config?: TutorialConfig;
}

export const TutorialVideo: React.FC<TutorialProps> = ({ config }) => {
  if (!config || config.segments.length === 0) {
    return (
      <AbsoluteFill
        style={{
          background: "#0f0c29",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontFamily: "Inter, sans-serif",
          color: "#94a3b8",
          fontSize: 24,
        }}
      >
        No tutorial config. Run: npm run record &amp;&amp; npm run generate-config
      </AbsoluteFill>
    );
  }

  const totalVideoFrames = getTotalVideoFrames(
    config.segments,
    config.stepSlideFrames
  );

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(145deg, #0f0c29, #1a0e3a, #0f0c29)",
      }}
    >
      <Particles count={15} color="139, 92, 246" seed="tutorial-bg" />

      <Sequence durationInFrames={config.introFrames}>
        <TutorialIntro title={config.title} subtitle={config.subtitle} />
      </Sequence>

      <Sequence from={config.introFrames} durationInFrames={totalVideoFrames}>
        <VideoSection config={config} totalVideoFrames={totalVideoFrames} />
      </Sequence>

      <Sequence
        from={config.introFrames + totalVideoFrames}
        durationInFrames={config.outroFrames}
      >
        <TutorialOutro />
      </Sequence>
    </AbsoluteFill>
  );
};

const VideoSection: React.FC<{
  config: TutorialConfig;
  totalVideoFrames: number;
}> = ({ config, totalVideoFrames }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { segments, stepSlideFrames } = config;
  const totalSteps = segments.length;

  // Determine active segment for zoom
  let activeIndex = 0;
  for (let i = 0; i < segments.length; i++) {
    const vidStart = getSegmentOutputStart(segments, i, stepSlideFrames);
    const vidEnd = vidStart + segments[i].outputDurationFrames;
    if (frame >= vidStart && frame < vidEnd) {
      activeIndex = i;
      break;
    }
    if (i === segments.length - 1) activeIndex = i;
  }

  const currentSeg = segments[activeIndex];
  const prevSeg = activeIndex > 0 ? segments[activeIndex - 1] : currentSeg;

  const currentZoom = getZoomTransform(currentSeg.zoom, width, height, VP_W, VP_H, BASE_SCALE);
  const prevZoom = getZoomTransform(prevSeg.zoom, width, height, VP_W, VP_H, BASE_SCALE);

  const segStart = getSegmentOutputStart(segments, activeIndex, stepSlideFrames);
  const localFrame = Math.max(0, frame - segStart);
  const zoomSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 20, mass: 0.8, stiffness: 80 },
  });
  const zoom =
    activeIndex === 0 && localFrame < 2
      ? currentZoom
      : lerpZoom(prevZoom, currentZoom, zoomSpring);

  const fadeIn = interpolate(frame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [totalVideoFrames - 15, totalVideoFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const videoSrc = config.videoSrc
    ? staticFile(config.videoSrc)
    : "";

  return (
    <AbsoluteFill>
      {/* Step slides */}
      {segments.map((seg, i) => (
        <Sequence
          key={`slide-${i}`}
          from={getStepSlideStart(segments, i, stepSlideFrames)}
          durationInFrames={stepSlideFrames}
        >
          <StepSlide
            stepNumber={i + 1}
            totalSteps={totalSteps}
            label={seg.label}
          />
        </Sequence>
      ))}

      {/* Video + overlays */}
      <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>
        <AbsoluteFill
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: VP_W * BASE_SCALE,
              height: VP_H * BASE_SCALE,
              borderRadius: 12,
              overflow: "hidden",
              boxShadow:
                "0 8px 40px rgba(0,0,0,0.6), 0 0 80px rgba(139, 92, 246, 0.15), inset 0 0 0 1px rgba(139, 92, 246, 0.2)",
              transform: `scale(${zoom.scale}) translate(${zoom.translateX}px, ${zoom.translateY}px)`,
              transformOrigin: "center center",
            }}
          >
            {videoSrc &&
              segments.map((seg, i) => {
                const outputStart = getSegmentOutputStart(segments, i, stepSlideFrames);
                const sourceStartFrame = Math.round((seg.sourceStartMs / 1000) * fps);
                const playbackRate = getPlaybackRate(seg, fps);

                return (
                  <Sequence
                    key={`vid-${i}`}
                    from={outputStart}
                    durationInFrames={seg.outputDurationFrames}
                  >
                    <OffthreadVideo
                      src={videoSrc}
                      startFrom={sourceStartFrame}
                      playbackRate={playbackRate}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </Sequence>
                );
              })}
          </div>
        </AbsoluteFill>

        {/* Vignette */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.4) 100%)",
            pointerEvents: "none",
            zIndex: 50,
          }}
        />

        {/* Overlays */}
        {segments.map((seg, i) => {
          const outputStart = getSegmentOutputStart(segments, i, stepSlideFrames);
          const dur = seg.outputDurationFrames;
          const offsetX = (width - VP_W * BASE_SCALE) / 2;
          const offsetY = (height - VP_H * BASE_SCALE) / 2;

          return (
            <Sequence key={`overlay-${i}`} from={outputStart} durationInFrames={dur}>
              <StepIndicator
                currentStep={i + 1}
                totalSteps={totalSteps}
                label={seg.label}
                durationInFrames={dur}
              />
              {seg.description && (
                <DescriptionBox text={seg.description} durationInFrames={dur} />
              )}
              {seg.clickCoordinates && (
                <CursorHighlight
                  x={seg.clickCoordinates.x * BASE_SCALE + offsetX}
                  y={seg.clickCoordinates.y * BASE_SCALE + offsetY}
                  clickFrame={10}
                  durationInFrames={dur}
                />
              )}
              {seg.callout && seg.clickCoordinates && (
                <Sequence from={5} durationInFrames={Math.max(1, dur - 5)}>
                  <Callout
                    text={seg.callout.text}
                    x={seg.clickCoordinates.x * BASE_SCALE + offsetX}
                    y={seg.clickCoordinates.y * BASE_SCALE + offsetY}
                    position={seg.callout.position}
                    durationInFrames={Math.max(1, dur - 5)}
                  />
                </Sequence>
              )}
              {seg.speedLabel && (
                <SpeedIndicator label={seg.speedLabel} durationInFrames={dur} />
              )}
            </Sequence>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
