import { useCurrentFrame, interpolate } from "remotion";

export const GlowOrb: React.FC<{
  x: string;
  y: string;
  size: number;
  color: string;
  pulseSpeed?: number;
  delay?: number;
}> = ({ x, y, size, color, pulseSpeed = 0.02, delay = 0 }) => {
  const frame = useCurrentFrame();

  const scale = 1 + Math.sin((frame + delay) * pulseSpeed) * 0.15;
  const fadeIn = interpolate(frame, [0, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${color}, transparent 70%)`,
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity: fadeIn,
        filter: "blur(2px)",
      }}
    />
  );
};
