import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface DescriptionBoxProps {
  text: string;
  durationInFrames?: number;
}

export const DescriptionBox: React.FC<DescriptionBoxProps> = ({
  text,
  durationInFrames = 90,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Enter — delayed 10 frames
  const enter = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 18, mass: 0.7 },
  });
  const enterY = interpolate(enter, [0, 1], [30, 0], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
  });
  const enterOpacity = interpolate(enter, [0, 1], [0, 1], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
  });

  // Exit — last 10 frames
  const exitStart = durationInFrames - 10;
  const exitY = interpolate(frame, [exitStart, durationInFrames], [0, 20], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOpacity = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const translateY = enterY + exitY;
  const opacity = enterOpacity * exitOpacity;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 32,
        left: 32,
        right: 32,
        transform: `translateY(${translateY}px)`,
        opacity,
        zIndex: 100,
      }}
    >
      <div
        style={{
          background: "rgba(15, 12, 41, 0.85)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(139, 92, 246, 0.3)",
          borderRadius: 14,
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            width: 6,
            height: 32,
            borderRadius: 3,
            background: "linear-gradient(180deg, #8b5cf6, #a78bfa)",
            flexShrink: 0,
          }}
        />
        <div
          style={{
            color: "#e2e8f0",
            fontFamily: "Inter, sans-serif",
            fontSize: 22,
            fontWeight: 500,
            lineHeight: 1.4,
          }}
        >
          {text}
        </div>
      </div>
    </div>
  );
};
