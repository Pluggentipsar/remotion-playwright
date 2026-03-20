import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Particles } from "../components/Particles";
import { GlowOrb } from "../components/GlowOrb";

interface TutorialIntroProps {
  title?: string;
  subtitle?: string;
}

export const TutorialIntro: React.FC<TutorialIntroProps> = ({
  title = "Tutorial",
  subtitle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Title: spring in from frame 5
  const titleSpring = spring({
    frame: Math.max(0, frame - 5),
    fps,
    config: { damping: 10, stiffness: 60, mass: 0.8 },
  });
  const titleY = interpolate(titleSpring, [0, 1], [40, 0]);
  const titleOpacity = interpolate(titleSpring, [0, 1], [0, 1]);
  const titleScale = interpolate(titleSpring, [0, 1], [0.9, 1]);

  // Subtitle: slide up from frame 25
  const subSpring = spring({
    frame: Math.max(0, frame - 25),
    fps,
    config: { damping: 14, stiffness: 100 },
  });
  const subY = interpolate(subSpring, [0, 1], [25, 0]);
  const subOpacity = interpolate(subSpring, [0, 1], [0, 1]);

  // Accent line: from frame 35
  const lineSpring = spring({
    frame: Math.max(0, frame - 35),
    fps,
    config: { damping: 18, stiffness: 120 },
  });
  const lineWidth = interpolate(lineSpring, [0, 1], [0, 120]);

  // Scene exit: fade from frame 70 to 90
  const exitOpacity = interpolate(frame, [70, 90], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(145deg, #0f0c29, #1a0e3a, #0f0c29)",
        opacity: exitOpacity,
      }}
    >
      {/* Background effects */}
      <Particles count={25} color="139, 92, 246" seed="intro-particles" />
      <GlowOrb x="30%" y="40%" size={300} color="rgba(139, 92, 246, 0.08)" pulseSpeed={0.015} />
      <GlowOrb x="70%" y="55%" size={200} color="rgba(167, 139, 250, 0.06)" pulseSpeed={0.02} delay={20} />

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
        {/* Title */}
        <div
          style={{
            transform: `translateY(${titleY}px) scale(${titleScale})`,
            opacity: titleOpacity,
            fontFamily: "Inter, sans-serif",
            fontWeight: 800,
            fontSize: 64,
            color: "#fff",
            textAlign: "center",
            letterSpacing: -1,
          }}
        >
          {title}
        </div>

        {/* Accent line */}
        <div
          style={{
            width: lineWidth,
            height: 4,
            borderRadius: 2,
            background: "linear-gradient(90deg, #8b5cf6, #a78bfa)",
            opacity: lineSpring,
          }}
        />

        {/* Subtitle */}
        <div
          style={{
            transform: `translateY(${subY}px)`,
            opacity: subOpacity,
            fontFamily: "Inter, sans-serif",
            fontWeight: 500,
            fontSize: 28,
            color: "#94a3b8",
            textAlign: "center",
            marginTop: 8,
          }}
        >
          {subtitle}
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
