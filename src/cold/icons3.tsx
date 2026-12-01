import React from "react";
import { Icon, type IconProps } from "../ww1/icons";

/** Extra white line icons for the Cold War (same 100×100 convention as ../ww1/icons). */

export const Sputnik: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <circle cx="34" cy="34" r="18" />
    <path d="M48 44 L96 70 M44 50 L86 92 M38 52 L60 98 M52 38 L98 50" />
  </Icon>
);

export const Earth: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <circle cx="50" cy="50" r="44" />
    <path d="M20 30 Q34 22 40 34 Q46 46 34 52 Q24 56 22 68 M60 14 Q70 26 62 34 Q56 40 66 48 Q78 54 74 70 Q70 80 58 84" />
  </Icon>
);

export const Moon: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <circle cx="50" cy="50" r="44" />
    <circle cx="34" cy="36" r="8" />
    <circle cx="62" cy="60" r="11" />
    <circle cx="40" cy="70" r="5" />
  </Icon>
);

export const Phone: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M10 42 Q10 22 50 22 Q90 22 90 42 L74 46 L70 36 L30 36 L26 46 Z M30 46 L22 84 L78 84 L70 46 Z" />
    <circle cx="50" cy="64" r="10" />
  </Icon>
);

export const Teleprinter: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M10 56 L90 56 L96 88 L4 88 Z M28 56 L28 34 L72 34 L72 56 M34 34 L34 6 L66 6 L66 34 M40 16 L60 16 M40 24 L56 24" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d={`M${16 + i * 12} 70 L${22 + i * 12} 70`} />
    ))}
    <path d="M20 78 L80 78" />
  </Icon>
);

export const Monitor: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <rect x="6" y="8" width="88" height="62" rx="4" />
    <path d="M40 70 L36 88 L64 88 L60 70 M24 92 L76 92" />
  </Icon>
);

export const Helicopter: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M14 30 L86 30 M50 30 L50 40 M24 56 Q24 40 46 40 L62 40 Q74 42 76 56 Q72 66 56 66 L34 66 Q24 64 24 56 Z M76 52 L96 48 L96 42 M36 66 L32 76 M60 66 L64 76 M24 76 L72 76" />
  </Icon>
);

export const SpaceStation: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <rect x="40" y="38" width="20" height="24" />
    <path d="M40 50 L26 50 M60 50 L74 50" />
    <rect x="4" y="36" width="22" height="28" />
    <rect x="74" y="36" width="22" height="28" />
    <path d="M15 36 L15 64 M85 36 L85 64 M50 38 L50 24 M50 62 L50 80" />
  </Icon>
);

export const Gate: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M6 94 L6 20 L22 20 L22 94 M78 94 L78 20 L94 20 L94 20 L94 94 M22 30 L78 30 M2 94 L98 94" />
  </Icon>
);

export const Barrier: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M10 80 L10 50 L18 50 L18 80 M18 56 L96 56 M2 80 L30 80" />
    <path d="M30 56 L30 50 M50 56 L50 50 M70 56 L70 50" />
  </Icon>
);

export const Microphone: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <rect x="38" y="6" width="24" height="44" rx="12" />
    <path d="M28 40 Q28 64 50 64 Q72 64 72 40 M50 64 L50 86 M34 88 L66 88" />
  </Icon>
);

export const Spire: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M30 96 L30 60 L70 60 L70 96 M36 60 L36 40 L64 40 L64 60 M42 40 L50 8 L58 40 M44 74 L56 74 L56 96 L44 96 Z" />
  </Icon>
);

export const Mountain2: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M2 90 L30 40 L44 62 L62 26 L98 90 Z M54 40 L62 48 L70 40" />
  </Icon>
);
