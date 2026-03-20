import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Particles } from "../components/Particles";
import { GlowOrb } from "../components/GlowOrb";

export const TutorialOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Flash on entry
  const flashOpacity = interpolate(frame, [0, 3, 10], [0, 0.15, 0], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
  });

  // Checkmark + "Klart!"
  const checkSpring = spring({
    frame: Math.max(0, frame - 5),
    fps,
    config: { damping: 8, stiffness: 100, mass: 0.6 },
  });
  const checkScale = interpolate(checkSpring, [0, 1], [0, 1]);
  const checkOpacity = interpolate(checkSpring, [0, 1], [0, 1]);

  // Summary bullets — staggered
  const bullets = [
    "Gratis text-till-tal-verktyg",
    "50+ språk och 200+ röster",
    "Ladda ner som MP3",
  ];

  // CTA
  const ctaSpring = spring({
    frame: Math.max(0, frame - 50),
    fps,
    config: { damping: 14, stiffness: 80 },
  });
  const ctaY = interpolate(ctaSpring, [0, 1], [20, 0]);
  const ctaOpacity = interpolate(ctaSpring, [0, 1], [0, 1]);
  const ctaPulse = 1 + Math.sin(frame * 0.1) * 0.02;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(145deg, #0f0c29, #1a0e3a, #0f0c29)",
      }}
    >
      {/* Background */}
      <Particles count={20} color="139, 92, 246" seed="outro-particles" />
      <GlowOrb x="50%" y="35%" size={350} color="rgba(34, 197, 94, 0.08)" pulseSpeed={0.015} />
      <GlowOrb x="25%" y="60%" size={200} color="rgba(139, 92, 246, 0.06)" pulseSpeed={0.02} delay={15} />

      {/* Flash */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#fff",
          opacity: flashOpacity,
          pointerEvents: "none",
        }}
      />

      {/* Content */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 24,
        }}
      >
        {/* Checkmark circle */}
        <div
          style={{
            transform: `scale(${checkScale})`,
            opacity: checkOpacity,
            width: 80,
            height: 80,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #22c55e, #16a34a)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            boxShadow: "0 4px 30px rgba(34, 197, 94, 0.4)",
          }}
        >
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 13l4 4L19 7"
              stroke="#fff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* "Klart!" title */}
        <div
          style={{
            transform: `scale(${checkScale})`,
            opacity: checkOpacity,
            fontFamily: "Inter, sans-serif",
            fontWeight: 800,
            fontSize: 52,
            color: "#fff",
          }}
        >
          Klart!
        </div>

        {/* Bullet points */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
          {bullets.map((text, i) => {
            const bulletSpring = spring({
              frame: Math.max(0, frame - 25 - i * 8),
              fps,
              config: { damping: 14, stiffness: 100 },
            });
            const bulletX = interpolate(bulletSpring, [0, 1], [30, 0]);
            const bulletOpacity = interpolate(bulletSpring, [0, 1], [0, 1]);

            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  transform: `translateX(${bulletX}px)`,
                  opacity: bulletOpacity,
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "#8b5cf6",
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: 24,
                    color: "#cbd5e1",
                    fontWeight: 500,
                  }}
                >
                  {text}
                </span>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div
          style={{
            marginTop: 16,
            transform: `translateY(${ctaY}px) scale(${ctaPulse})`,
            opacity: ctaOpacity,
            fontFamily: "Inter, sans-serif",
            fontWeight: 700,
            fontSize: 22,
            color: "#a78bfa",
            letterSpacing: 0.5,
          }}
        >
          Prova på luvvoice.com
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
