import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface SpeedIndicatorProps {
  label: string; // e.g. "6x"
  durationInFrames?: number;
}

export const SpeedIndicator: React.FC<SpeedIndicatorProps> = ({
  label,
  durationInFrames = 90,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Enter — spring pop-in
  const enter = spring({
    frame,
    fps,
    config: { damping: 12, mass: 0.5, stiffness: 150 },
  });
  const enterScale = interpolate(enter, [0, 1], [0.3, 1], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
  });

  // Exit — last 8 frames
  const exitStart = durationInFrames - 8;
  const exitOpacity = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle pulse on the chevrons
  const chevronOffset = Math.sin(frame * 0.3) * 2;

  return (
    <div
      style={{
        position: "absolute",
        top: 80,
        right: 32,
        transform: `scale(${enterScale})`,
        opacity: enter * exitOpacity,
        zIndex: 120,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          background: "rgba(245, 158, 11, 0.15)",
          border: "1px solid rgba(245, 158, 11, 0.4)",
          borderRadius: 20,
          padding: "6px 14px",
          backdropFilter: "blur(8px)",
        }}
      >
        {/* Speed label */}
        <span
          style={{
            color: "#f59e0b",
            fontFamily: "Inter, sans-serif",
            fontWeight: 700,
            fontSize: 16,
          }}
        >
          {label}
        </span>

        {/* Double chevron */}
        <div
          style={{
            display: "flex",
            gap: 2,
            transform: `translateX(${chevronOffset}px)`,
          }}
        >
          {[0, 1].map((i) => (
            <div
              key={i}
              style={{
                width: 0,
                height: 0,
                borderTop: "6px solid transparent",
                borderBottom: "6px solid transparent",
                borderLeft: "8px solid #f59e0b",
                opacity: 0.6 + i * 0.4,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
