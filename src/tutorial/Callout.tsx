import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface CalloutProps {
  text: string;
  x: number;
  y: number;
  position?: "above" | "below" | "left" | "right";
  durationInFrames?: number;
}

const OFFSETS: Record<string, { dx: number; dy: number }> = {
  above: { dx: 0, dy: -70 },
  below: { dx: 0, dy: 70 },
  left: { dx: -160, dy: 0 },
  right: { dx: 160, dy: 0 },
};

export const Callout: React.FC<CalloutProps> = ({
  text,
  x,
  y,
  position = "above",
  durationInFrames = 60,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Enter
  const enter = spring({
    frame,
    fps,
    config: { damping: 12, mass: 0.6, stiffness: 120 },
  });
  const enterScale = interpolate(enter, [0, 1], [0.5, 1], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
  });
  const enterOpacity = interpolate(enter, [0, 1], [0, 1], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
  });

  // Exit — last 8 frames
  const exitStart = durationInFrames - 8;
  const exitScale = interpolate(frame, [exitStart, durationInFrames], [1, 0.3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOpacity = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const scale = enterScale * exitScale;
  const opacity = enterOpacity * exitOpacity;
  const offset = OFFSETS[position];

  return (
    <div
      style={{
        position: "absolute",
        left: x + offset.dx,
        top: y + offset.dy,
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity,
        zIndex: 150,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          background: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
          color: "#fff",
          fontFamily: "Inter, sans-serif",
          fontWeight: 700,
          fontSize: 18,
          padding: "8px 18px",
          borderRadius: 10,
          boxShadow: "0 4px 20px rgba(124, 58, 237, 0.5)",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>

      <div
        style={{
          position: "absolute",
          left: "50%",
          ...(position === "above" ? { bottom: -8 } : {}),
          ...(position === "below" ? { top: -8 } : {}),
          transform: `translateX(-50%) rotate(${position === "above" ? 0 : 180}deg)`,
          width: 0,
          height: 0,
          borderLeft: "8px solid transparent",
          borderRight: "8px solid transparent",
          borderTop: "8px solid #7c3aed",
        }}
      />
    </div>
  );
};
