import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  label: string;
  durationInFrames?: number;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  currentStep,
  totalSteps,
  label,
  durationInFrames = 90,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Enter
  const slideIn = spring({ frame, fps, config: { damping: 15, mass: 0.8 } });
  const enterY = interpolate(slideIn, [0, 1], [-60, 0]);
  const enterOpacity = interpolate(slideIn, [0, 1], [0, 1]);

  // Exit — last 10 frames
  const exitStart = durationInFrames - 10;
  const exitY = interpolate(frame, [exitStart, durationInFrames], [0, -50], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOpacity = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const translateY = enterY + exitY;
  const opacity = enterOpacity * exitOpacity;
  const progress = currentStep / totalSteps;

  return (
    <div
      style={{
        position: "absolute",
        top: 24,
        left: 24,
        right: 24,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        transform: `translateY(${translateY}px)`,
        opacity,
        zIndex: 100,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div
          style={{
            background: "linear-gradient(135deg, #8b5cf6, #6d28d9)",
            color: "#fff",
            fontFamily: "Inter, sans-serif",
            fontWeight: 700,
            fontSize: 18,
            padding: "6px 14px",
            borderRadius: 8,
            boxShadow: "0 2px 12px rgba(139, 92, 246, 0.4)",
          }}
        >
          Steg {currentStep}/{totalSteps}
        </div>
        <div
          style={{
            color: "#fff",
            fontFamily: "Inter, sans-serif",
            fontWeight: 600,
            fontSize: 20,
            textShadow: "0 1px 4px rgba(0,0,0,0.8)",
          }}
        >
          {label}
        </div>
      </div>

      <div
        style={{
          height: 4,
          borderRadius: 2,
          background: "rgba(255,255,255,0.15)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${progress * 100}%`,
            background: "linear-gradient(90deg, #8b5cf6, #a78bfa)",
            borderRadius: 2,
          }}
        />
      </div>
    </div>
  );
};
