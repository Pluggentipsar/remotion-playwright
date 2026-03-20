import { useCurrentFrame, useVideoConfig, interpolate, random } from "remotion";

export const Particles: React.FC<{
  count?: number;
  color?: string;
  seed?: string;
}> = ({ count = 40, color = "139, 92, 246", seed = "particles" }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const particles = Array.from({ length: count }, (_, i) => ({
    x: random(`${seed}-x-${i}`) * width,
    y: random(`${seed}-y-${i}`) * height,
    size: random(`${seed}-s-${i}`) * 4 + 1,
    speed: random(`${seed}-sp-${i}`) * 0.8 + 0.2,
    opacity: random(`${seed}-o-${i}`) * 0.6 + 0.1,
    delay: random(`${seed}-d-${i}`) * 60,
  }));

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {particles.map((p, i) => {
        const y = (p.y - (frame - p.delay) * p.speed) % (height + 40);
        const adjustedY = y < -20 ? y + height + 40 : y;
        const float = Math.sin((frame + p.delay) * 0.03) * 15;
        const fadeIn = interpolate(frame, [0, 30], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: p.x + float,
              top: adjustedY,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              background: `rgba(${color}, ${p.opacity * fadeIn})`,
              boxShadow: `0 0 ${p.size * 3}px rgba(${color}, ${p.opacity * 0.5 * fadeIn})`,
            }}
          />
        );
      })}
    </div>
  );
};
