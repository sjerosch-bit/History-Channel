import React from "react";
import { Icon, type IconProps } from "../ww1/icons";

/** Extra white line icons for World War Two (same 100×100 convention as ../ww1/icons). */

export const Easel: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M20 10 L80 10 L80 62 L20 62 Z M34 62 L22 96 M66 62 L78 96 M50 62 L50 90 M30 50 Q44 26 58 40 Q66 30 72 46" />
  </Icon>
);

export const Enigma: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <rect x="8" y="30" width="84" height="60" rx="4" />
    <path d="M8 30 L20 10 L80 10 L92 30" />
    <circle cx="35" cy="20" r="5" />
    <circle cx="50" cy="20" r="5" />
    <circle cx="65" cy="20" r="5" />
    {[0, 1, 2].map((r) =>
      [0, 1, 2, 3, 4, 5, 6].map((c) => <circle key={`${r}-${c}`} cx={20 + c * 10} cy={46 + r * 14} r="3" />),
    )}
  </Icon>
);

export const RadioMast: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M50 14 L30 96 M50 14 L70 96 M38 64 L62 64 M42 44 L58 44 M34 80 L66 80" />
    <path d="M30 10 Q22 20 30 30 M70 10 Q78 20 70 30 M20 4 Q8 20 20 36 M80 4 Q92 20 80 36" />
  </Icon>
);

export const City: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M2 96 L98 96 M8 96 L8 60 L22 60 L22 96 M26 96 L26 40 L42 40 L42 96 M46 96 L46 54 L56 54 L56 30 L66 30 L66 96 M70 96 L70 66 L92 66 L92 96" />
  </Icon>
);

export const AtomCloud: React.FC<IconProps> = (pr) => (
  <Icon {...pr} fill="rgba(242,242,242,0.10)">
    <path d="M12 38 Q8 12 34 12 Q50 -2 66 12 Q92 12 88 38 Q72 52 50 46 Q28 52 12 38 Z" />
    <path d="M26 50 Q50 62 74 50" fill="none" />
    <path d="M40 48 Q38 74 30 94 L70 94 Q62 74 60 48" />
    <path d="M14 96 Q50 82 86 96" fill="none" />
  </Icon>
);

export const Plane: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M4 52 L70 48 Q90 48 96 52 Q90 56 70 56 Z M40 50 L58 18 L66 18 L58 50 M40 54 L58 86 L66 86 L58 54 M12 50 L6 38 L14 38 L22 50 M12 54 L6 66 L14 66 L22 54" />
  </Icon>
);

export const Carrier: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M2 50 L98 50 L88 66 L12 66 Z M62 50 L62 34 L76 34 L76 50 M68 34 L68 24" />
  </Icon>
);

export const LandingCraft: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M6 70 L82 70 L94 46 L94 40 L84 40 L80 52 L6 52 Z M14 52 L14 44 M28 52 L28 44 M42 52 L42 44 M56 52 L56 44" />
    <circle cx="14" cy="40" r="4" />
    <circle cx="28" cy="40" r="4" />
    <circle cx="42" cy="40" r="4" />
    <circle cx="56" cy="40" r="4" />
  </Icon>
);

export const Boat: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M10 62 L90 62 L76 80 L22 80 Z M50 62 L50 16 L78 56 L50 56" />
  </Icon>
);

export const Bunker: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M2 30 L98 30 M10 30 L10 34 M20 30 L20 34 M24 50 L76 50 L76 92 L24 92 Z M44 30 L44 50 M50 66 L60 66 L60 92" />
  </Icon>
);

export const CampGate: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M10 96 L10 40 L36 40 L36 96 M64 96 L64 40 L90 40 L90 96 M36 40 L50 18 L64 40 M50 18 L50 8 M36 60 L64 60 M4 96 L96 96 M42 96 L50 68 M58 96 L50 68" />
  </Icon>
);

export const Candle: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M38 40 L62 40 L62 94 L38 94 Z M50 40 L50 32 M50 8 Q60 20 50 30 Q40 20 50 8 Z" />
  </Icon>
);

export const Handshake: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M2 46 L22 40 L44 52 L62 44 L80 52 L98 46 M22 40 L22 66 L40 78 Q48 82 54 76 L72 62 L80 52 M40 64 L48 58 M50 70 L58 64 M30 72 L38 66" />
  </Icon>
);

export const Missile: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M50 4 Q62 16 62 30 L62 76 L38 76 L38 30 Q38 16 50 4 Z M38 60 L26 80 L38 76 M62 60 L74 80 L62 76 M44 76 L50 94 L56 76" />
  </Icon>
);

export const Mountain: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M2 90 L34 30 L52 62 L64 46 L98 90 Z M26 44 L34 52 L42 44" />
  </Icon>
);

export const Podium: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M28 54 L72 54 L66 96 L34 96 Z M40 54 L40 40 M60 54 L60 40 M40 42 L60 42" />
    <circle cx="50" cy="16" r="10" />
    <path d="M50 26 L50 40 M50 30 L30 18 M50 30 L70 36" />
  </Icon>
);

export const Wagon: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M6 28 L94 28 L94 74 L6 74 Z M50 28 L50 74 M2 88 L98 88" />
    <circle cx="24" cy="80" r="7" />
    <circle cx="76" cy="80" r="7" />
  </Icon>
);

export const Helmet: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M14 66 Q14 26 50 24 Q86 26 86 66 L96 74 L4 74 Z M14 58 L86 58" />
  </Icon>
);
