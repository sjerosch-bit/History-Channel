import React from "react";
import { AbsoluteFill, random } from "remotion";
import { C, FONT, GLOW, RED_GLOW } from "../ww1/theme";
import { Stage } from "../ww1/kit";
import * as J from "../ww2/icons2";
import * as Y from "./icons5";

/**
 * Thumbnails for "You're 11 When WW2 Begins".
 * Laid out at 1920×1080; render at scale 2/3 for 1280×720.
 */

const Big: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({ children, size, style }) => (
  <div style={{ position: "absolute", fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 0.9, textTransform: "uppercase", color: C.white, filter: GLOW, ...style }}>
    {children}
  </div>
);

const RedBox: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({ children, size, style }) => (
  <div style={{ position: "absolute", fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1, color: C.white, backgroundColor: C.red, padding: "10px 28px 14px", boxShadow: "0 0 30px rgba(229,50,45,0.55)", ...style }}>
    {children}
  </div>
);

const Embers: React.FC = () => (
  <g stroke="none" fill={C.red} opacity={0.8}>
    {Array.from({ length: 50 }).map((_, i) => (
      <circle key={i} cx={900 + random(`ex${i}`) * 1020} cy={random(`ey${i}`) * 1000} r={2 + random(`er${i}`) * 5} />
    ))}
  </g>
);

/** A: the boy in front of his burning city. Text: "AGE 11" + "1939". */
export const KDThumbAge: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 70% 100%, rgba(229,50,45,0.55) 0%, rgba(229,50,45,0.15) 45%, transparent 70%)" }} />
    <Stage strokeWidth={9} style={{ opacity: 0.75 }}>
      <Embers />
      <J.City x={880} y={640} s={4.4} />
      <J.City x={1380} y={680} s={4} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Y.Flame key={i} x={900 + i * 170} y={760 - (i % 2) * 70} s={1.7} color={C.red} />
      ))}
    </Stage>
    <Stage strokeWidth={16}>
      <Y.Boy x={1000} y={120} s={9.4} />
    </Stage>
    <Big size={330} style={{ left: 70, top: 120 }}>
      Age
      <br />
      <span style={{ color: C.red, filter: RED_GLOW }}>11</span>
    </Big>
    <RedBox size={110} style={{ left: 80, bottom: 110 }}>1939</RedBox>
  </AbsoluteFill>
);

/** B: eleven to twenty-one. Boy with neckerchief left, young man with ballot right. Text: "11 → 21". */
export const KDThumbSpan: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 960, background: "linear-gradient(to right, rgba(229,50,45,0.35), transparent)" }} />
    <Stage strokeWidth={16}>
      <Y.Boy x={160} y={300} s={6.6} color={C.red} />
      <path d="M380 560 L460 630 L540 560" stroke={C.white} strokeWidth={14} />
      <g transform="translate(980 330) scale(7.2)">
        <circle cx="50" cy="14" r="10" vectorEffect="non-scaling-stroke" />
        <path d="M50 24 L50 62 M50 34 L32 52 M50 34 L76 58 M50 62 L36 92 M50 62 L64 92" vectorEffect="non-scaling-stroke" />
      </g>
      <Y.BallotBox x={1500} y={640} s={3.4} />
    </Stage>
    <Big size={300} style={{ left: 0, right: 0, top: 60, textAlign: "center" }}>
      11 <span style={{ color: C.red, filter: RED_GLOW }}>→</span> 21
    </Big>
    <RedBox size={96} style={{ left: 700, bottom: 110 }}>WW2</RedBox>
  </AbsoluteFill>
);

/** C: a schoolboy next to a huge flak gun, searchlights behind. Text: "SCHOOLBOY SOLDIER". */
export const KDThumbFlak: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Stage strokeWidth={60} style={{ opacity: 0.25 }}>
      <path d="M1100 1080 L700 0 M1500 1080 L1800 0" />
    </Stage>
    <Stage strokeWidth={14}>
      <Y.FlakGun x={820} y={-60} s={11.6} />
    </Stage>
    <Stage strokeWidth={14} style={{ filter: RED_GLOW }}>
      <Y.Boy x={600} y={540} s={5} color={C.red} />
    </Stage>
    <Big size={230} style={{ left: 70, top: 110 }}>
      School
      <br />
      boy
    </Big>
    <RedBox size={120} style={{ left: 76, bottom: 120 }}>SOLDIER</RedBox>
  </AbsoluteFill>
);
