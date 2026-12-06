import React from "react";
import { AbsoluteFill, random } from "remotion";
import { C, FONT, GLOW, RED_GLOW } from "../ww1/theme";
import { Stage } from "../ww1/kit";
import * as I from "../ww1/icons";
import * as J from "../ww2/icons2";

/**
 * Thumbnails for Stalingrad, D-Day and the Liberation of France.
 * Laid out at 1920×1080; render at scale 2/3 for 1280×720.
 */

const Big: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({ children, size, style }) => (
  <div style={{ position: "absolute", fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 0.92, textTransform: "uppercase", color: C.white, filter: GLOW, ...style }}>
    {children}
  </div>
);

const RedBox: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({ children, size, style }) => (
  <div style={{ position: "absolute", fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1, color: C.white, backgroundColor: C.red, padding: "10px 28px 14px", boxShadow: "0 0 30px rgba(229,50,45,0.55)", ...style }}>
    {children}
  </div>
);

const Ruins: React.FC = () => (
  <path d="M900 1080 L900 620 L980 540 L1040 640 L1120 520 L1120 1080 M1180 1080 L1180 700 L1260 640 L1320 720 L1320 1080 M1380 1080 L1380 460 L1440 520 L1500 420 L1500 1080 M1560 1080 L1560 640 L1660 560 L1720 660 L1720 1080 M1780 1080 L1780 700 L1920 640" />
);

const SnowDots: React.FC = () => (
  <g stroke="none" fill={C.white} opacity={0.6}>
    {Array.from({ length: 60 }).map((_, i) => (
      <circle key={i} cx={random(`tx${i}`) * 1920} cy={random(`ty${i}`) * 1080} r={2 + random(`tr${i}`) * 4} />
    ))}
  </g>
);

const Eiffel: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M100 0 L100 40 M100 40 L60 400 M100 40 L140 400 M70 300 L130 300 M80 200 L120 200 M40 400 Q100 330 160 400 M20 400 L180 400" vectorEffect="non-scaling-stroke" />
  </g>
);

export const SGThumbRat: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Stage strokeWidth={10} style={{ opacity: 0.7 }}>
      <SnowDots />
      <Ruins />
    </Stage>
    <Stage strokeWidth={18} style={{ filter: RED_GLOW }}>
      <I.Rat x={980} y={420} s={7.6} color={C.red} />
    </Stage>
    <Big size={250} style={{ left: 70, top: 110 }}>
      The <span style={{ color: C.red }}>rat</span>
      <br />
      war
    </Big>
    <RedBox size={96} style={{ left: 76, bottom: 110 }}>STALINGRAD</RedBox>
  </AbsoluteFill>
);

export const SGThumbClassic: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Stage strokeWidth={12} style={{ filter: GLOW }}>
      <SnowDots />
      <Ruins />
    </Stage>
    <Big size={230} style={{ left: 70, top: 160 }}>Stalingrad</Big>
    <RedBox size={110} style={{ left: 76, top: 420 }}>1942–1943</RedBox>
  </AbsoluteFill>
);

export const DDThumbFailed: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Stage strokeWidth={14} style={{ filter: GLOW }}>
      <path d="M0 900 Q480 870 960 900 T1920 900" opacity={0.6} />
      <g transform="rotate(-6 1400 500)">
        <I.Paper x={1080} y={120} s={7} />
      </g>
    </Stage>
    <Stage strokeWidth={16} style={{ filter: RED_GLOW }}>
      <path d="M1200 420 L1600 380 M1200 520 L1560 480" stroke={C.red} />
    </Stage>
    <Big size={230} style={{ left: 70, top: 110 }}>
      It almost
      <br />
      <span style={{ color: C.red }}>failed</span>
    </Big>
    <RedBox size={96} style={{ left: 76, bottom: 110 }}>D-DAY 1944</RedBox>
  </AbsoluteFill>
);

export const DDThumbClassic: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Stage strokeWidth={12} style={{ filter: GLOW }}>
      <path d="M0 760 Q480 730 960 760 T1920 760" />
      {[0, 1, 2].map((i) => (
        <J.LandingCraft key={i} x={900 + i * 330} y={600 + (i % 2) * 120} s={3} />
      ))}
    </Stage>
    <Big size={300} style={{ left: 70, top: 110 }}>D-Day</Big>
    <RedBox size={110} style={{ left: 76, top: 420 }}>6 JUNE 1944</RedBox>
  </AbsoluteFill>
);

export const FRThumbOrder: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <div style={{ position: "absolute", left: 1000, top: 60, width: 900, height: 900, borderRadius: "50%", background: "radial-gradient(circle, rgba(229,50,45,0.25), rgba(229,50,45,0) 62%)" }} />
    <Stage strokeWidth={18} style={{ filter: GLOW }}>
      <Eiffel x={1220} y={60} s={2.4} />
    </Stage>
    <Big size={240} style={{ left: 70, top: 110 }}>
      Order
      <br />
      <span style={{ color: C.red }}>ignored</span>
    </Big>
    <RedBox size={84} style={{ left: 76, bottom: 110 }}>LIBERATION OF FRANCE</RedBox>
  </AbsoluteFill>
);

export const FRThumbClassic: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Stage strokeWidth={18} style={{ filter: GLOW }}>
      <Eiffel x={1300} y={60} s={2.4} />
    </Stage>
    <Big size={200} style={{ left: 70, top: 130 }}>
      Liberation
      <br />
      of France
    </Big>
    <RedBox size={110} style={{ left: 76, top: 560 }}>1944</RedBox>
  </AbsoluteFill>
);
