import { motion } from "motion/react";

interface PetAvatarProps {
  name: string;
  level: number;
  happiness: number;
  hunger: number;
  energy: number;
}

function getMoodExpression(
  happiness: number,
  hunger: number,
  energy: number,
): string {
  if (hunger > 80 || energy < 15) return "tired";
  if (happiness < 25) return "sad";
  if (happiness > 75 && hunger < 30 && energy > 60) return "happy";
  return "neutral";
}

export function PetAvatar({
  name,
  level,
  happiness,
  hunger,
  energy,
}: PetAvatarProps) {
  const mood = getMoodExpression(happiness, hunger, energy);

  const eyeExpressionMap: Record<
    string,
    { scaleY: number; translateY: number }
  > = {
    happy: { scaleY: 0.4, translateY: 1 },
    sad: { scaleY: 1, translateY: 0 },
    tired: { scaleY: 0.3, translateY: 2 },
    neutral: { scaleY: 1, translateY: 0 },
  };
  const eyeExpression = eyeExpressionMap[mood] ?? { scaleY: 1, translateY: 0 };

  const mouthPathMap: Record<string, string> = {
    happy: "M 34 58 Q 40 64 46 58",
    sad: "M 34 62 Q 40 56 46 62",
    tired: "M 36 60 Q 40 61 44 60",
    neutral: "M 35 60 Q 40 62 45 60",
  };
  const mouthPath = mouthPathMap[mood] ?? "M 35 60 Q 40 62 45 60";

  const glowColorMap: Record<string, string> = {
    happy: "#00ffff",
    sad: "#b44cff",
    tired: "#a0a0a0",
    neutral: "#00ffff",
  };
  const glowColor = glowColorMap[mood] ?? "#00ffff";

  return (
    <div className="flex flex-col items-center gap-3" data-ocid="pet.avatar">
      <motion.div
        className="relative"
        animate={{ y: [0, -8, 0] }}
        transition={{
          duration: 3,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
      >
        {/* Outer glow ring */}
        <motion.div
          className="absolute inset-0 rounded-full -z-10"
          style={{
            filter: "blur(20px)",
            background: glowColor,
            opacity: 0.35,
            transform: "scale(1.3)",
          }}
          animate={{ opacity: [0.25, 0.5, 0.25] }}
          transition={{
            duration: 2.5,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        />

        {/* Pixel-style pet SVG */}
        <svg
          width="120"
          height="120"
          viewBox="0 0 80 80"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            imageRendering: "pixelated",
            filter: `drop-shadow(0 0 10px ${glowColor})`,
          }}
          aria-label={`${name} the CryptoPet`}
          role="img"
        >
          <defs>
            <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6644dd" />
              <stop offset="50%" stopColor="#8833cc" />
              <stop offset="100%" stopColor="#442299" />
            </linearGradient>
            <linearGradient id="tailGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00ffff" />
              <stop offset="100%" stopColor="#00aacc" />
            </linearGradient>
            <linearGradient id="furGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#cc44ff" />
              <stop offset="100%" stopColor="#9900cc" />
            </linearGradient>
          </defs>

          {/* Tail */}
          <path
            d="M 52 58 Q 68 48 70 38 Q 72 28 62 26 Q 56 28 58 36 Q 60 44 52 52"
            fill="url(#tailGrad)"
          />

          {/* Body */}
          <rect
            x="22"
            y="38"
            width="32"
            height="28"
            rx="4"
            fill="url(#bodyGrad)"
          />
          {/* Pixel belly pattern */}
          <rect
            x="28"
            y="44"
            width="4"
            height="4"
            fill="#9966ff"
            opacity="0.6"
          />
          <rect
            x="34"
            y="44"
            width="4"
            height="4"
            fill="#9966ff"
            opacity="0.6"
          />
          <rect
            x="40"
            y="44"
            width="4"
            height="4"
            fill="#9966ff"
            opacity="0.6"
          />
          <rect
            x="28"
            y="50"
            width="4"
            height="4"
            fill="#9966ff"
            opacity="0.4"
          />
          <rect
            x="34"
            y="50"
            width="4"
            height="4"
            fill="#9966ff"
            opacity="0.4"
          />
          <rect
            x="40"
            y="50"
            width="4"
            height="4"
            fill="#9966ff"
            opacity="0.4"
          />

          {/* Legs */}
          <rect
            x="24"
            y="62"
            width="8"
            height="10"
            rx="2"
            fill="url(#bodyGrad)"
          />
          <rect
            x="44"
            y="62"
            width="8"
            height="10"
            rx="2"
            fill="url(#bodyGrad)"
          />

          {/* Head */}
          <rect
            x="24"
            y="16"
            width="28"
            height="26"
            rx="6"
            fill="url(#furGrad)"
          />

          {/* Ears (pixel style) */}
          <rect
            x="22"
            y="10"
            width="8"
            height="10"
            rx="2"
            fill="url(#furGrad)"
          />
          <rect
            x="46"
            y="10"
            width="8"
            height="10"
            rx="2"
            fill="url(#furGrad)"
          />
          <rect
            x="24"
            y="12"
            width="4"
            height="6"
            rx="1"
            fill="#ff66ff"
            opacity="0.6"
          />
          <rect
            x="48"
            y="12"
            width="4"
            height="6"
            rx="1"
            fill="#ff66ff"
            opacity="0.6"
          />

          {/* Eyes */}
          <motion.g
            style={{
              transformOrigin: "35px 28px",
              scaleY: eyeExpression.scaleY,
              translateY: eyeExpression.translateY,
            }}
          >
            <ellipse cx="34" cy="28" rx="4" ry="4" fill="#00ffff" />
            <ellipse cx="34" cy="28" rx="2" ry="2" fill="#002222" />
            <rect
              x="35"
              y="26"
              width="1"
              height="1"
              fill="white"
              opacity="0.9"
            />
          </motion.g>
          <motion.g
            style={{
              transformOrigin: "46px 28px",
              scaleY: eyeExpression.scaleY,
              translateY: eyeExpression.translateY,
            }}
          >
            <ellipse cx="46" cy="28" rx="4" ry="4" fill="#00ffff" />
            <ellipse cx="46" cy="28" rx="2" ry="2" fill="#002222" />
            <rect
              x="47"
              y="26"
              width="1"
              height="1"
              fill="white"
              opacity="0.9"
            />
          </motion.g>

          {/* Nose */}
          <ellipse cx="40" cy="35" rx="2" ry="1.5" fill="#ff88cc" />

          {/* Mouth */}
          <path
            d={mouthPath}
            stroke="#ff88cc"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          />

          {/* Neon chest gem */}
          <ellipse cx="38" cy="50" rx="4" ry="4" fill="#00ffff" opacity="0.9" />
          <ellipse cx="38" cy="50" rx="2" ry="2" fill="white" opacity="0.7" />

          {/* Level indicator pixels */}
          {Array.from(
            { length: Math.min(level, 5) },
            (__, idx) => 30 + idx * 5,
          ).map((xPos) => (
            <rect
              key={`level-dot-x${xPos}`}
              x={xPos}
              y={70}
              width="3"
              height="3"
              rx="0.5"
              fill="#00ffff"
              opacity="0.9"
            />
          ))}
        </svg>
      </motion.div>

      {/* Name + Level badge */}
      <div className="flex flex-col items-center gap-1">
        <span
          className="font-display font-bold text-xl tracking-widest uppercase"
          style={{ color: "#00ffff", textShadow: "0 0 12px #00ffff88" }}
        >
          {name}
        </span>
        <span
          className="font-mono text-xs px-3 py-0.5 rounded-sm border"
          style={{
            color: "#b44cff",
            borderColor: "#b44cff55",
            background: "#b44cff18",
            textShadow: "0 0 8px #b44cff88",
          }}
        >
          LVL {level}
        </span>
      </div>
    </div>
  );
}
