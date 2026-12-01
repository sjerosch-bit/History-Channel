import React from "react";
import { Icon, type IconProps } from "../ww1/icons";

/** Extra white line icons for The Plot to Kill Hitler (same 100×100 convention as ../ww1/icons). */

export const Bottle: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M42 6 L58 6 L58 22 Q74 32 74 50 L74 92 L26 92 L26 50 Q26 32 42 22 Z M26 56 L74 56 M26 78 L74 78" />
  </Icon>
);

export const Briefcase: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <rect x="8" y="30" width="84" height="58" rx="6" />
    <path d="M36 30 L36 18 L64 18 L64 30 M8 52 L92 52 M44 48 L56 48 L56 58 L44 58 Z" />
  </Icon>
);

export const Hut: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M4 44 L50 14 L96 44 M12 40 L12 92 L88 92 L88 40 M22 54 L40 54 L40 72 L22 72 Z M60 54 L78 54 L78 72 L60 72 Z M31 54 L31 72 M69 54 L69 72 M12 60 L22 60 M78 60 L88 60" />
  </Icon>
);

export const BunkerBox: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M6 92 L6 30 Q50 14 94 30 L94 92 Z M40 92 L40 66 L60 66 L60 92" />
  </Icon>
);

/** Map table seen from above, with the heavy table support. */
export const TableTop: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <rect x="4" y="26" width="92" height="48" />
    <rect x="66" y="30" width="8" height="40" />
    <rect x="22" y="30" width="8" height="40" />
  </Icon>
);

export const Truck: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M4 36 L60 36 L60 74 L4 74 Z M60 48 L80 48 L94 60 L94 74 L60 74" />
    <circle cx="22" cy="78" r="8" />
    <circle cx="78" cy="78" r="8" />
  </Icon>
);

export const Vial: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M40 8 L60 8 M44 8 L44 26 L30 70 Q28 90 50 92 Q72 90 70 70 L56 26 L56 8 M34 62 L66 62" />
  </Icon>
);

export const Trousers: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M24 8 L76 8 L80 94 L60 94 L50 40 L40 94 L20 94 Z M24 18 L76 18 M28 70 L36 64 L34 76 M64 60 L72 66 L66 72" />
  </Icon>
);

export const IronCross: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M38 8 L62 8 L58 34 Q70 38 66 42 L92 38 L92 62 L66 58 Q70 62 58 66 L62 92 L38 92 L42 66 Q30 62 34 58 L8 62 L8 38 L34 42 Q30 38 42 34 Z" />
  </Icon>
);

export const EyePatch: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <circle cx="50" cy="50" r="36" />
    <path d="M18 34 L82 30 M28 38 L48 38 L46 54 L30 54 Z" />
    <circle cx="64" cy="46" r="4" />
  </Icon>
);
