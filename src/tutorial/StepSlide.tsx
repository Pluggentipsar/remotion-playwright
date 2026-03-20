import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  random,
} from "remotion";

interface StepSlideProps {
  stepNumber: number;
  totalSteps: number;
  label: string;
}

const ACCENT_COLORS = [
  "#8b5cf6", // purple
  "#6366f1", // indigo
  "#3b82f6", // blue
  "#06b6d4", // cyan
  "#14b8a6", // teal
  "#22c55e", // green
  "#8b5cf6", // purple
  "#f59e0b", // amber
  "#ef4444", // red
  "#22c55e", // green
];

export const StepSlide: React.FC<StepSlideProps> = ({
  stepNumber,
  totalSteps,
  label,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const accent = ACCENT_COLORS[(stepNumber - 1) % ACCENT_COLORS.length];

  // Step number — pops in fast
  const numSpring = spring({
    frame,
    fps,
    config: { damping: 10, stiffness: 150, mass: 0.5 },
  });
  const numScale = interpolate(numSpring, [0, 1], [0, 1], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
  });

  // Label — slides in from right, slightly delayed
  const labelSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 14, stiffness: 100, mass: 0.6 },
  });
  const labelX = interpolate(labelSpring, [0, 1], [80, 0]);
  const labelOpacity = interpolate(labelSpring, [0, 1], [0, 1]);

  // Progress dots
  const dotsSpring = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  // Exit — fast fade at end (last 8 frames of a 40-frame slide)
  const exitOpacity = interpolate(frame, [32, 40], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Decorative line
  const lineWidth = interpolate(frame, [0, 20], [0, 200], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
  });

  // Subtle floating particles (3 only, lightweight)
  const particles = Array.from({ length: 5 }, (_, i) => ({
    x: random(`slide-${stepNumber}-px-${i}`) * 1920,
    y: random(`slide-${stepNumber}-py-${i}`) * 1080,
    size: random(`slide-${stepNumber}-ps-${i}`) * 6 + 2,
    speed: random(`slide-${stepNumber}-psp-${i}`) * 0.5 + 0.3,
  }));

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, #0f0c29, #1a1040, #0f0c29)`,
        opacity: exitOpacity,
      }}
    >
      {/* Floating particles */}
      {particles.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: p.x + Math.sin(frame * 0.05 + i) * 20,
            top: p.y - frame * p.speed,
            width: p.size,
            height: p.size,
            borderRadius: "50%",
            background: `${accent}30`,
            boxShadow: `0 0 ${p.size * 2}px ${accent}20`,
          }}
        />
      ))}

      {/* Accent glow behind number */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "42%",
          width: 250,
          height: 250,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accent}15, transparent 70%)`,
          transform: "translate(-50%, -50%)",
        }}
      />

      {/* Content */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 16,
        }}
      >
        {/* Step number circle */}
        <div
          style={{
            transform: `scale(${numScale})`,
            width: 90,
            height: 90,
            borderRadius: "50%",
            border: `3px solid ${accent}`,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            boxShadow: `0 0 30px ${accent}40`,
          }}
        >
          <span
            style={{
              fontFamily: "Inter, sans-serif",
              fontWeight: 800,
              fontSize: 40,
              color: accent,
            }}
          >
            {stepNumber}
          </span>
        </div>

        {/* Decorative line */}
        <div
          style={{
            width: lineWidth,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
            opacity: 0.6,
          }}
        />

        {/* Label */}
        <div
          style={{
            transform: `translateX(${labelX}px)`,
            opacity: labelOpacity,
            fontFamily: "Inter, sans-serif",
            fontWeight: 700,
            fontSize: 42,
            color: "#fff",
            textAlign: "center",
            maxWidth: 900,
            lineHeight: 1.2,
          }}
        >
          {label}
        </div>

        {/* Progress dots */}
        <div
          style={{
            display: "flex",
            gap: 8,
            marginTop: 12,
            opacity: dotsSpring,
          }}
        >
          {Array.from({ length: totalSteps }, (_, i) => (
            <div
              key={i}
              style={{
                width: i + 1 === stepNumber ? 24 : 8,
                height: 8,
                borderRadius: 4,
                background:
                  i + 1 === stepNumber
                    ? accent
                    : i + 1 < stepNumber
                      ? `${accent}80`
                      : "rgba(255,255,255,0.2)",
                transition: "none",
              }}
            />
          ))}
        </div>
      </AbsoluteFill>

      {/* Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.5) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
