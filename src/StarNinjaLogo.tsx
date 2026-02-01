import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";

// Shuriken (Ninja Star) SVG Component
const Shuriken: React.FC<{
  size: number;
  rotation: number;
  opacity: number;
  scale: number;
  x: number;
  y: number;
  glowIntensity: number;
}> = ({ size, rotation, opacity, scale, x, y, glowIntensity }) => {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${scale})`,
        opacity,
        filter: glowIntensity > 0 ? `drop-shadow(0 0 ${glowIntensity * 20}px rgba(255, 255, 255, 0.8))` : undefined,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Four-pointed ninja star */}
        <path
          d="M50 0 L55 40 L100 50 L55 55 L50 100 L45 55 L0 50 L45 40 Z"
          fill="#E8E8E8"
        />
        {/* Center hole */}
        <circle cx="50" cy="50" r="6" fill="#1a1a1a" />
        {/* Inner ring */}
        <circle cx="50" cy="50" r="10" fill="none" stroke="#c0c0c0" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

// Particle/Sparkle Component
const Sparkle: React.FC<{
  x: number;
  y: number;
  size: number;
  opacity: number;
  delay: number;
  frame: number;
  fps: number;
}> = ({ x, y, size, opacity, delay, frame, fps }) => {
  const delayFrames = delay * fps;
  const localFrame = Math.max(0, frame - delayFrames);

  const sparkleOpacity = interpolate(
    localFrame,
    [0, 5, 15, 25],
    [0, opacity, opacity, 0],
    { extrapolateRight: "clamp" }
  );

  const sparkleScale = interpolate(
    localFrame,
    [0, 10, 25],
    [0.3, 1, 0.5],
    { extrapolateRight: "clamp" }
  );

  if (frame < delayFrames) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size,
        backgroundColor: "white",
        borderRadius: "50%",
        transform: `scale(${sparkleScale})`,
        opacity: sparkleOpacity,
        boxShadow: `0 0 ${size * 2}px ${size}px rgba(255, 255, 255, 0.6)`,
      }}
    />
  );
};

// Trail effect for shuriken
const ShurikenTrail: React.FC<{
  x: number;
  y: number;
  opacity: number;
  rotation: number;
}> = ({ x, y, opacity, rotation }) => {
  if (opacity <= 0) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 80,
        height: 4,
        background: `linear-gradient(to left, rgba(255,255,255,${opacity}), transparent)`,
        transform: `translate(-100%, -50%) rotate(${rotation}deg)`,
        transformOrigin: "right center",
        borderRadius: 2,
      }}
    />
  );
};

export const StarNinjaLogo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // === TIMING ===
  const shurikenFlyInEnd = 0.8 * fps;
  const shurikenSettleEnd = 1.2 * fps;
  const textStartFrame = 0.6 * fps;
  const starTextDuration = 0.6 * fps;
  const ninjaStartFrame = 1.0 * fps;
  const ninjaTextDuration = 0.5 * fps;
  const glowPulseStart = 1.5 * fps;

  // === SHURIKEN ANIMATION ===
  // Fly in from right side
  const shurikenProgress = interpolate(
    frame,
    [0, shurikenFlyInEnd],
    [0, 1],
    { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
  );

  const shurikenX = interpolate(
    shurikenProgress,
    [0, 1],
    [width + 100, width * 0.62]
  );

  const shurikenY = interpolate(
    shurikenProgress,
    [0, 1],
    [height * 0.2, height * 0.38]
  );

  // Continuous rotation during flight, then slow down
  const rotationSpeed = frame < shurikenFlyInEnd ? 15 : 3;
  const shurikenRotation = frame * rotationSpeed;

  // Scale with spring when landing
  const shurikenScale = spring({
    frame: Math.max(0, frame - shurikenFlyInEnd * 0.7),
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  // Opacity
  const shurikenOpacity = interpolate(
    frame,
    [0, 10],
    [0, 1],
    { extrapolateRight: "clamp" }
  );

  // Glow pulse after settling
  const glowFrame = Math.max(0, frame - glowPulseStart);
  const glowIntensity = interpolate(
    glowFrame % (fps * 2),
    [0, fps * 0.5, fps, fps * 1.5, fps * 2],
    [0.3, 0.8, 0.5, 0.8, 0.3],
    { extrapolateRight: "clamp" }
  );
  const showGlow = frame > glowPulseStart;

  // Trail opacity (only during flight)
  const trailOpacity = interpolate(
    frame,
    [0, shurikenFlyInEnd * 0.5, shurikenFlyInEnd],
    [0, 0.8, 0],
    { extrapolateRight: "clamp" }
  );

  // === TEXT ANIMATIONS ===
  // "Star" text reveal
  const starProgress = interpolate(
    frame,
    [textStartFrame, textStartFrame + starTextDuration],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
  );

  const starOpacity = interpolate(
    frame,
    [textStartFrame, textStartFrame + 15],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const starX = interpolate(
    starProgress,
    [0, 1],
    [-50, 0]
  );

  // "Ninja" text slide up
  const ninjaProgress = spring({
    frame: Math.max(0, frame - ninjaStartFrame),
    fps,
    config: { damping: 15, stiffness: 80 },
  });

  const ninjaOpacity = interpolate(
    frame,
    [ninjaStartFrame, ninjaStartFrame + 15],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const ninjaY = interpolate(
    ninjaProgress,
    [0, 1],
    [30, 0]
  );

  // === SPARKLES ===
  const sparkles = [
    { x: width * 0.65, y: height * 0.32, size: 6, delay: 1.3 },
    { x: width * 0.58, y: height * 0.42, size: 4, delay: 1.5 },
    { x: width * 0.68, y: height * 0.38, size: 5, delay: 1.7 },
    { x: width * 0.55, y: height * 0.35, size: 3, delay: 1.9 },
    { x: width * 0.7, y: height * 0.45, size: 4, delay: 2.1 },
  ];

  // === BACKGROUND GRADIENT ===
  const bgOpacity = interpolate(
    frame,
    [0, fps],
    [0.8, 1],
    { extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at center, #2a2a2a ${bgOpacity * 20}%, #0d0d0d 70%, #000000 100%)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Shuriken trail */}
      <ShurikenTrail
        x={shurikenX}
        y={shurikenY}
        opacity={trailOpacity}
        rotation={-10}
      />

      {/* Main logo container */}
      <div
        style={{
          position: "relative",
          width: 800,
          height: 500,
        }}
      >
        {/* "Star" text */}
        <div
          style={{
            position: "absolute",
            top: 80,
            left: 80,
            opacity: starOpacity,
            transform: `translateX(${starX}px)`,
          }}
        >
          <span
            style={{
              fontFamily: "'Pacifico', 'Brush Script MT', cursive",
              fontSize: 180,
              color: "#E8E8E8",
              textShadow: showGlow
                ? `0 0 ${glowIntensity * 30}px rgba(255, 255, 255, 0.5)`
                : "none",
              letterSpacing: "-0.02em",
            }}
          >
            Star
          </span>
        </div>

        {/* "Ninja" text */}
        <div
          style={{
            position: "absolute",
            top: 260,
            left: 140,
            opacity: ninjaOpacity,
            transform: `translateY(${ninjaY}px)`,
          }}
        >
          <span
            style={{
              fontFamily: "'Pacifico', 'Brush Script MT', cursive",
              fontSize: 160,
              color: "#E8E8E8",
              textShadow: showGlow
                ? `0 0 ${glowIntensity * 30}px rgba(255, 255, 255, 0.5)`
                : "none",
              letterSpacing: "-0.02em",
            }}
          >
            Ninja
          </span>
        </div>
      </div>

      {/* Shuriken */}
      <Shuriken
        size={140}
        rotation={shurikenRotation}
        opacity={shurikenOpacity}
        scale={shurikenScale}
        x={shurikenX}
        y={shurikenY}
        glowIntensity={showGlow ? glowIntensity : 0}
      />

      {/* Sparkles */}
      {sparkles.map((sparkle, index) => (
        <Sparkle
          key={index}
          x={sparkle.x}
          y={sparkle.y}
          size={sparkle.size}
          opacity={0.9}
          delay={sparkle.delay}
          frame={frame}
          fps={fps}
        />
      ))}

      {/* Subtle vignette overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.4) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
