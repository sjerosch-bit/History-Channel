import React from "react";
import { C } from "./theme";

/**
 * Simple white line icons, each drawn in a 100×100 box.
 * Place them with x/y (top-left, in 1920×1080 stage units) and s (scale).
 * `p` (0→1) draws the strokes on; `color` overrides the stroke colour.
 */
export type IconProps = {
  x: number;
  y: number;
  s?: number;
  p?: number;
  color?: string;
  fill?: string;
  opacity?: number;
  rotate?: number;
};

export const Icon: React.FC<IconProps & { children: React.ReactNode }> = ({
  x,
  y,
  s = 1,
  p = 1,
  color = C.white,
  fill = "none",
  opacity = 1,
  rotate = 0,
  children,
}) => (
  <g
    transform={`translate(${x} ${y}) scale(${s}) rotate(${rotate} 50 50)`}
    stroke={color}
    fill={fill}
    opacity={opacity}
    strokeDasharray={p < 1 ? 1 : undefined}
    strokeDashoffset={p < 1 ? 1 - p : undefined}
  >
    {React.Children.map(children, (child) =>
      React.isValidElement(child)
        ? React.cloneElement(child as React.ReactElement<Record<string, unknown>>, {
            vectorEffect: "non-scaling-stroke",
            pathLength: p < 1 ? 1 : undefined,
          })
        : child,
    )}
  </g>
);

export const Car: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M6 62 L14 46 L30 42 L40 30 L66 30 L76 42 L92 46 L94 62 Z" />
    <circle cx="26" cy="66" r="9" />
    <circle cx="76" cy="66" r="9" />
  </Icon>
);

export const Person: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <circle cx="50" cy="14" r="10" />
    <path d="M50 24 L50 62 M50 34 L32 52 M50 34 L68 52 M50 62 L36 92 M50 62 L64 92" />
  </Icon>
);

export const PersonArmsUp: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <circle cx="50" cy="14" r="10" />
    <path d="M50 24 L50 62 M50 34 L30 14 M50 34 L70 14 M50 62 L36 92 M50 62 L64 92" />
  </Icon>
);

export const PersonRun: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <circle cx="58" cy="14" r="10" />
    <path d="M56 24 L46 58 M52 34 L72 46 M52 34 L34 40 M46 58 L64 74 L60 94 M46 58 L30 76 L18 74" />
  </Icon>
);

export const Hat: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M20 70 L80 70 M30 70 Q32 40 50 38 Q68 40 70 70 M54 38 Q70 10 86 20" />
  </Icon>
);

export const Clock: React.FC<IconProps & { minute?: number; hour?: number }> = ({
  minute = 59,
  hour = 10,
  ...pr
}) => {
  const ma = (minute / 60) * 360;
  const ha = ((hour % 12) / 12) * 360 + (minute / 60) * 30;
  const end = (a: number, r: number) =>
    `${50 + r * Math.sin((a * Math.PI) / 180)} ${50 - r * Math.cos((a * Math.PI) / 180)}`;
  return (
    <Icon {...pr}>
      <circle cx="50" cy="50" r="44" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = i * 30;
        return <path key={i} d={`M${end(a, 38)} L${end(a, 43)}`} />;
      })}
      <path d={`M50 50 L${end(ha, 22)}`} />
      <path d={`M50 50 L${end(ma, 34)}`} />
    </Icon>
  );
};

export const Gift: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <rect x="18" y="40" width="64" height="48" />
    <path d="M14 40 L86 40 M50 40 L50 88 M50 40 Q30 18 38 30 Q42 36 50 40 Q58 36 62 30 Q70 18 50 40" />
  </Icon>
);

export const Snowflake: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M50 10 L50 90 M15 30 L85 70 M15 70 L85 30" />
  </Icon>
);

export const Crown: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M14 76 L10 30 L32 52 L50 20 L68 52 L90 30 L86 76 Z M14 86 L86 86" />
  </Icon>
);

export const Head: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <circle cx="50" cy="44" r="22" />
    <path d="M20 96 Q22 70 50 68 Q78 70 80 96" />
  </Icon>
);

export const Liner: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M4 60 L96 60 L86 78 L12 78 Z M18 60 L18 46 L82 46 L82 60 M30 46 L30 30 L40 30 L40 46 M48 46 L48 30 L58 30 L58 46 M66 46 L66 30 L76 30 L76 46" />
  </Icon>
);

export const Submarine: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M6 58 Q10 44 30 44 L76 44 Q94 46 94 54 Q92 64 76 66 L30 66 Q10 66 6 58 Z M42 44 L44 32 L60 32 L62 44 M52 32 L52 22 L58 22" />
  </Icon>
);

export const Tank: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M2 62 Q8 22 40 22 L72 22 Q98 26 98 62 L86 86 L14 86 Z M12 64 L88 64 M38 46 L60 46 L60 64 L38 64 Z M60 54 L78 54" />
    <circle cx="26" cy="75" r="4" />
    <circle cx="50" cy="75" r="4" />
    <circle cx="74" cy="75" r="4" />
  </Icon>
);

export const Paper: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M22 8 L66 8 L80 22 L80 92 L22 92 Z M66 8 L66 22 L80 22 M32 36 L70 36 M32 50 L70 50 M32 64 L60 64" />
  </Icon>
);

export const Carriage: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M6 30 Q50 18 94 30 L94 72 L6 72 Z M14 40 L28 40 L28 54 L14 54 Z M36 40 L50 40 L50 54 L36 54 Z M58 40 L72 40 L72 54 L58 54 Z M80 40 L88 40 L88 66 L80 66 Z M2 86 L98 86" />
    <circle cx="22" cy="78" r="7" />
    <circle cx="78" cy="78" r="7" />
  </Icon>
);

export const Bed: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M6 40 L6 84 M94 56 L94 84 M6 66 L94 66 M18 58 L88 58 L88 66" />
    <circle cx="20" cy="50" r="8" />
  </Icon>
);

export const Palace: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M4 88 L96 88 M10 88 L10 46 L90 46 L90 88 M4 46 L50 18 L96 46 M22 56 L22 80 M36 56 L36 80 M50 56 L50 80 M64 56 L64 80 M78 56 L78 80" />
  </Icon>
);

export const Calendar: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <rect x="10" y="16" width="80" height="76" rx="4" />
    <path d="M10 36 L90 36 M30 8 L30 24 M70 8 L70 24" />
  </Icon>
);

export const Bomb: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <circle cx="44" cy="60" r="28" />
    <path d="M62 38 L72 28 M72 28 Q80 18 90 22" />
  </Icon>
);

export const Sandwich: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M10 42 Q50 14 90 42 L90 48 L10 48 Z M10 58 L90 58 M10 70 L90 70 L86 80 L14 80 Z" />
  </Icon>
);

export const Rat: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M20 70 Q24 46 52 46 Q74 46 82 62 L92 66 L82 70 Z M20 70 Q8 72 4 60" />
    <circle cx="70" cy="50" r="5" />
  </Icon>
);

export const Wire: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M10 80 L10 40 M90 80 L90 40 M10 50 Q30 30 50 50 Q70 70 90 50 M10 64 Q30 44 50 64 Q70 84 90 64 M28 44 L34 36 M64 58 L70 50" />
  </Icon>
);

export const MachineGun: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M12 44 L70 44 L70 58 L12 58 Z M70 50 L96 50 M30 58 L18 88 M44 58 L56 88 M24 44 L24 34 L40 34 L40 44" />
  </Icon>
);

export const Canister: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <rect x="30" y="24" width="40" height="66" rx="8" />
    <path d="M42 24 L42 12 L58 12 L58 24 M58 16 L74 16" />
  </Icon>
);

export const GasMask: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M20 30 Q50 6 80 30 L80 60 Q50 92 20 60 Z" />
    <circle cx="36" cy="44" r="9" />
    <circle cx="64" cy="44" r="9" />
    <path d="M42 70 L58 70 L58 88 L42 88 Z" />
  </Icon>
);

export const Tree: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M50 6 L80 70 L20 70 Z M50 70 L50 94" />
  </Icon>
);

export const Anchor: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <circle cx="50" cy="16" r="8" />
    <path d="M50 24 L50 90 M30 38 L70 38 M14 62 Q18 88 50 90 Q82 88 86 62" />
  </Icon>
);

export const Coins: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <ellipse cx="50" cy="30" rx="30" ry="10" />
    <path d="M20 30 L20 74 Q50 92 80 74 L80 30 M20 45 Q50 62 80 45 M20 60 Q50 77 80 60" />
  </Icon>
);

export const Grave: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M50 10 L50 90 M28 32 L72 32" />
  </Icon>
);

export const Flag: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M20 94 L20 8 M20 12 L82 12 L70 32 L82 52 L20 52" />
  </Icon>
);

export const Pen: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M70 10 L90 30 L36 84 L14 90 L20 68 Z M62 18 L82 38" />
  </Icon>
);

export const Magnifier: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <circle cx="40" cy="40" r="28" />
    <path d="M60 60 L90 90" />
  </Icon>
);

export const Bread: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M10 70 Q8 34 50 30 Q92 34 90 70 Z M34 42 L28 56 M50 40 L46 56 M66 42 L64 56" />
  </Icon>
);

export const Hourglass: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M22 8 L78 8 M22 92 L78 92 M28 8 Q28 40 50 50 Q72 40 72 8 M28 92 Q28 60 50 50 Q72 60 72 92" />
  </Icon>
);

export const Lamp: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M30 40 L70 40 L60 14 L40 14 Z M50 40 L50 86 M34 88 L66 88" />
  </Icon>
);

export const Torpedo: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M10 50 L80 50 M80 44 Q96 50 80 56 Z" />
  </Icon>
);

export const Football: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <circle cx="50" cy="50" r="40" />
    <path d="M50 30 L66 42 L60 62 L40 62 L34 42 Z" />
  </Icon>
);

export const Shield: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M50 8 L86 20 L86 50 Q84 80 50 94 Q16 80 14 50 L14 20 Z" />
  </Icon>
);

export const Ship: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M10 60 L90 60 L80 76 L18 76 Z M30 60 L30 40 L70 40 L70 60 M48 40 L48 24" />
  </Icon>
);

/** A bursting flash (muzzle flash / explosion). */
export const Burst: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M50 4 L58 36 L92 22 L66 48 L96 62 L60 62 L66 96 L48 68 L24 92 L32 60 L4 56 L34 42 L14 14 L44 32 Z" />
  </Icon>
);

/** A bold "X" mark. */
export const Cross: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M14 14 L86 86 M86 14 L14 86" />
  </Icon>
);
