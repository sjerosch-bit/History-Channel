import React from "react";
import { Icon, type IconProps } from "../ww1/icons";

/** Extra white line icons for "You're 11 When WW2 Begins" (same 100×100 convention as ../ww1/icons). */

/** Small boy: a shorter person with a big head. */
export const Boy: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <circle cx="50" cy="30" r="12" />
    <path d="M50 42 L50 70 M50 50 L36 64 M50 50 L64 64 M50 70 L40 94 M50 70 L60 94 M42 46 L50 54 L58 46" />
  </Icon>
);

/** Table radio (the People's Receiver). */
export const Radio: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M14 92 L14 30 Q50 6 86 30 L86 92 Z M24 40 Q50 24 76 40 L76 66 L24 66 Z M30 80 L44 80 M60 80 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0" />
    <path d="M30 50 L70 50 M30 58 L70 58" />
  </Icon>
);

/** Ration card with a grid of coupons. */
export const RationCard: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <rect x="10" y="12" width="80" height="76" rx="3" />
    <path d="M10 30 L90 30 M10 49 L90 49 M10 68 L90 68 M30 30 L30 88 M50 30 L50 88 M70 30 L70 88 M18 20 L50 20" />
  </Icon>
);

/** Window with cross bars (for the blackout). */
export const Window: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <rect x="14" y="10" width="72" height="80" />
    <path d="M50 10 L50 90 M14 50 L86 50" />
  </Icon>
);

export const Bell: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M50 6 L50 14 M24 76 Q26 30 50 14 Q74 30 76 76 Z M14 76 L86 76 M44 76 Q50 92 56 76" />
  </Icon>
);

/** Sack for scrap collections. */
export const Sack: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M38 20 L62 20 L56 30 Q86 46 82 80 Q78 94 50 94 Q22 94 18 80 Q14 46 44 30 Z M40 14 L60 14" />
  </Icon>
);

export const Envelope: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <rect x="8" y="24" width="84" height="56" rx="3" />
    <path d="M8 24 L50 56 L92 24 M8 80 L40 50 M92 80 L60 50" />
  </Icon>
);

/** Six-pointed star. */
export const Star6: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M50 8 L86 70 L14 70 Z M50 92 L14 30 L86 30 Z" />
  </Icon>
);

/** Steam locomotive. */
export const Loco: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M6 74 L6 44 L58 44 L58 22 L90 22 L90 74 Z M16 44 L16 24 L28 24 L28 44 M66 30 L82 30 L82 44 L66 44 Z M2 74 L98 74" />
    <circle cx="24" cy="82" r="8" />
    <circle cx="50" cy="82" r="8" />
    <circle cx="76" cy="82" r="8" />
  </Icon>
);

/** Air raid siren on a pole. */
export const Siren: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M50 52 L50 96 M36 96 L64 96 M26 20 L74 20 L74 52 L26 52 Z M26 36 L74 36 M38 20 L38 52 M50 20 L50 52 M62 20 L62 52" />
  </Icon>
);

export const Skis: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M30 90 L44 10 Q46 4 50 8 M56 90 L70 10 Q72 4 76 8 M20 60 L50 60 M48 60 L80 60" />
  </Icon>
);

/** Anti-aircraft gun. */
export const FlakGun: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M10 92 L90 92 M20 92 L50 70 L80 92 M50 70 L50 60 M36 64 L64 64 L64 52 L36 52 Z M50 56 L88 12 M54 60 L92 16" />
  </Icon>
);

export const Searchlight: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M30 92 L70 92 M40 92 L50 70 L60 92 M34 72 L66 72 L72 48 L28 48 Z M28 48 Q50 36 72 48" />
  </Icon>
);

/** Flame. */
export const Flame: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M50 94 Q16 90 20 60 Q24 40 40 24 Q40 44 50 50 Q50 26 64 6 Q70 34 80 50 Q90 70 78 84 Q68 94 50 94 Z M50 94 Q36 86 42 70 Q50 76 52 64 Q66 76 58 90" />
  </Icon>
);

/** Armband. */
export const Armband: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M20 34 Q50 24 80 34 L80 66 Q50 56 20 66 Z M20 34 Q10 50 20 66 M80 34 Q90 50 80 66" />
  </Icon>
);

/** Single-shot anti-tank tube. */
export const Tube: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M6 58 L66 58 L66 50 L6 50 Z M66 46 L86 42 Q98 54 86 66 L66 62 Z M24 58 L24 70 M40 58 L40 68" />
  </Icon>
);

/** Cardboard box (CARE package). */
export const Box: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M10 34 L50 18 L90 34 L90 80 L50 96 L10 80 Z M10 34 L50 50 L90 34 M50 50 L50 96 M30 26 L70 42" />
  </Icon>
);

/** Cigarette with smoke. */
export const Cigarette: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M8 62 L82 62 L82 74 L8 74 Z M66 62 L66 74 M88 56 Q80 44 90 34 Q98 24 90 12" />
  </Icon>
);

/** Banknote. */
export const Banknote: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <rect x="6" y="28" width="88" height="46" rx="3" />
    <circle cx="50" cy="51" r="12" />
    <path d="M14 36 L24 36 M76 66 L86 66" />
  </Icon>
);

/** Ballot box with a slip going in. */
export const BallotBox: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M14 46 L86 46 L86 94 L14 94 Z M36 46 L36 40 L64 40 L64 46 M40 40 L44 6 L72 10 L66 40 M50 20 L58 26 L66 14" />
  </Icon>
);

/** Shop window with goods on shelves. */
export const ShopWindow: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M6 16 L94 16 L94 92 L6 92 Z M6 30 L94 30 M14 56 L86 56 M14 82 L86 82" />
    <path d="M20 56 L20 44 L32 44 L32 56 M40 56 Q46 40 52 56 M62 56 L62 46 L78 46 L78 56 M22 82 L22 70 L36 70 L36 82 M46 82 L46 66 L54 66 L54 82 M64 82 Q72 66 80 82" />
  </Icon>
);

/** Coal wagon heaped with coal. */
export const CoalWagon: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M8 40 L92 40 L86 74 L14 74 Z M8 40 Q20 24 32 36 Q44 20 56 34 Q70 22 80 36 Q88 30 92 40 M2 86 L98 86" />
    <circle cx="28" cy="80" r="6" />
    <circle cx="72" cy="80" r="6" />
  </Icon>
);

/** Woman with a headscarf. */
export const Woman: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <circle cx="50" cy="14" r="10" />
    <path d="M38 16 Q50 -2 62 16 M50 24 L50 40 M50 32 L34 50 M50 32 L66 50 M50 40 L34 92 L66 92 Z" />
  </Icon>
);
