import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT, GLOW, RED_GLOW } from "../ww1/theme";
import { Stage } from "../ww1/kit";
import { Icon, type IconProps } from "../ww1/icons";

/**
 * Thumbnails for "A Day in the Life of a German Soldier".
 * Same look as the World War One/Two thumbnails. War-neutral (no dates),
 * because the video itself was made outside this project.
 * Laid out at 1920×1080; render at scale 2/3 for 1280×720.
 */

/** German steel helmet (Stahlhelm), side profile facing left. */
export const SteelHelmet: React.FC<IconProps> = (pr) => (
  <Icon {...pr}>
    <path d="M6 66 L18 60 Q20 28 50 24 Q78 24 84 50 L86 58 Q90 66 98 76 L84 78 Q80 70 76 68 L24 68 Q14 68 6 66 Z" />
    <path d="M18 60 Q50 55 85 58" />
    <circle cx="70" cy="46" r="3" />
  </Icon>
);

const Big: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({
  children,
  size,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: size,
      lineHeight: 0.92,
      textTransform: "uppercase",
      color: C.white,
      filter: GLOW,
      ...style,
    }}
  >
    {children}
  </div>
);

const RedBox: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({
  children,
  size,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: size,
      lineHeight: 1,
      color: C.white,
      backgroundColor: C.red,
      padding: "10px 28px 14px",
      boxShadow: "0 0 30px rgba(229,50,45,0.55)",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Faint trench-and-wire texture so the frame isn't empty. */
const Texture: React.FC = () => (
  <Stage strokeWidth={3} style={{ opacity: 0.3 }}>
    <path d="M0 900 L520 900 L560 1010 L860 1010 L900 900 L1920 900" />
    {Array.from({ length: 9 }).map((_, i) => (
      <path key={i} d={`M${980 + i * 110} 900 l0 -70 M${960 + i * 110} 850 q30 -30 60 0 q30 30 60 0`} />
    ))}
  </Stage>
);

/** A: huge helmet, "24 HOURS". */
export const DayThumbHelmet: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Texture />
    <div
      style={{
        position: "absolute",
        left: 900,
        top: 0,
        width: 1100,
        height: 1100,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(229,50,45,0.22), rgba(229,50,45,0) 62%)",
      }}
    />
    <Stage strokeWidth={20} style={{ filter: GLOW }}>
      <SteelHelmet x={930} y={40} s={9.6} fill="rgba(0,0,0,0.85)" />
    </Stage>
    <Big size={300} style={{ left: 70, top: 110 }}>
      24
      <br />
      <span style={{ color: C.red }}>Hours</span>
    </Big>
    <RedBox size={96} style={{ left: 76, top: 700 }}>
      GERMAN SOLDIER
    </RedBox>
  </AbsoluteFill>
);

/** B: 24-hour clock with the helmet inside, "ONE DAY". */
export const DayThumbClock: React.FC = () => {
  const cx = 1440;
  const cy = 540;
  const r = 430;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Texture />
      <Stage strokeWidth={14} style={{ filter: GLOW }}>
        <circle cx={cx} cy={cy} r={r} fill="rgba(0,0,0,0.9)" />
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (i / 24) * Math.PI * 2;
          const r1 = i % 6 === 0 ? r - 70 : r - 40;
          return (
            <path
              key={i}
              d={`M${cx + Math.sin(a) * r1} ${cy - Math.cos(a) * r1} L${cx + Math.sin(a) * (r - 14)} ${cy - Math.cos(a) * (r - 14)}`}
              strokeWidth={i % 6 === 0 ? 14 : 8}
            />
          );
        })}
        <SteelHelmet x={cx - 270} y={cy - 300} s={5.4} />
      </Stage>
      <Stage strokeWidth={26} style={{ filter: RED_GLOW }}>
        <path
          d={`M${cx} ${cy - r + 14} A${r - 14} ${r - 14} 0 1 1 ${cx - (r - 14) * Math.sin(Math.PI / 6)} ${cy - (r - 14) * Math.cos(Math.PI / 6)}`}
          stroke={C.red}
        />
      </Stage>
      <Big size={250} style={{ left: 70, top: 130 }}>
        One
        <br />
        <span style={{ color: C.red }}>Day</span>
      </Big>
      <RedBox size={90} style={{ left: 76, top: 680 }}>
        GERMAN SOLDIER
      </RedBox>
    </AbsoluteFill>
  );
};
