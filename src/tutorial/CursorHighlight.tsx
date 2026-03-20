import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface CursorHighlightProps {
  x: number;
  y: number;
  clickFrame?: number;
  durationInFrames?: number;
}

export const CursorHighlight: React.FC<CursorHighlightProps> = ({
  x,
  y,
  clickFrame = 10,
  durationInFrames = 60,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const relFrame = frame - clickFrame;

  // Ripple ring
  const ripple = spring({
    frame: Math.max(0, relFrame),
    fps,
    config: { damping: 12, mass: 0.5 },
  });
  const ringScale = interpolate(ripple, [0, 1], [0.3, 1.5], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
  });
  const ringOpacity = interpolate(ripple, [0, 1], [0.9, 0], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
  });

  // Cursor dot
  const pulse = Math.sin(frame * 0.15) * 0.15 + 1;
  const dotEnter = interpolate(frame, [0, 8], [0, 1], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
  });

  // Exit — last 6 frames
  const exitStart = durationInFrames - 6;
  const dotExit = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const dotOpacity = dotEnter * dotExit;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        pointerEvents: "none",
        zIndex: 200,
      }}
    >
      {relFrame >= 0 && (
        <div
          style={{
            position: "absolute",
            width: 60,
            height: 60,
            borderRadius: "50%",
            border: "3px solid #f59e0b",
            transform: `translate(-50%, -50%) scale(${ringScale})`,
            opacity: ringOpacity * dotExit,
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          width: 16,
          height: 16,
          borderRadius: "50%",
          background: "radial-gradient(circle, #f59e0b, #d97706)",
          boxShadow: "0 0 12px rgba(245, 158, 11, 0.6)",
          transform: `translate(-50%, -50%) scale(${pulse * dotExit})`,
          opacity: dotOpacity,
        }}
      />
    </div>
  );
};
