import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT, GLOW, RED_GLOW } from "../ww1/theme";
import { Stage } from "../ww1/kit";
import * as I from "../ww1/icons";
import * as J from "../ww2/icons2";
import { WorldMap } from "../ww1/map";

/**
 * YouTube thumbnails for "The Cold War Explained".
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

/** A: one man said no (the submarine). */
export const CWThumbNo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Stage strokeWidth={4} style={{ opacity: 0.4 }}>
      <path d="M0 250 Q240 225 480 250 T960 250 T1440 250 T1920 250" />
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={80 + (i * 137) % 1800} cy={330 + ((i * 89) % 600)} r={6 + (i % 3) * 4} />
      ))}
    </Stage>
    <Stage strokeWidth={16} style={{ filter: GLOW }}>
      <I.Submarine x={760} y={260} s={11.4} />
    </Stage>
    <Stage strokeWidth={14} style={{ filter: RED_GLOW }}>
      <I.Torpedo x={1260} y={760} s={5.4} color={C.red} />
    </Stage>
    <Big size={210} style={{ left: 70, top: 110 }}>
      One man
      <br />
      said <span style={{ color: C.red }}>no</span>
    </Big>
    <RedBox size={96} style={{ left: 76, bottom: 110 }}>
      THE COLD WAR
    </RedBox>
  </AbsoluteFill>
);

/** B: 13 days. */
export const CWThumb13: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Stage strokeWidth={3} style={{ opacity: 0.6 }}>
      <g transform="translate(560 -40) scale(0.85)">
        <WorldMap view="caribbean" strokes={{ USA: C.white, Cuba: C.red }} fills={{ Cuba: "rgba(229,50,45,0.45)" }} />
      </g>
    </Stage>
    <Stage strokeWidth={18} style={{ filter: RED_GLOW }}>
      <J.Missile x={1180} y={80} s={9} color={C.red} />
    </Stage>
    <Big size={320} style={{ left: 70, top: 90 }}>
      <span style={{ color: C.red }}>13</span>
      <br />
      Days
    </Big>
    <RedBox size={96} style={{ left: 76, bottom: 110 }}>
      THE COLD WAR
    </RedBox>
  </AbsoluteFill>
);

/** C: classic, USA vs USSR. */
export const CWThumbMap: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Stage strokeWidth={4}>
      <g transform="translate(120 140) scale(1)">
        <WorldMap view="atlantic" strokes={{ USA: C.white, USSR: C.white }} fills={{ USA: "rgba(242,242,242,0.35)", USSR: "rgba(229,50,45,0.7)" }} />
      </g>
    </Stage>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.7) 35%, rgba(0,0,0,0) 60%)" }} />
    <Big size={220} style={{ left: 0, right: 0, top: 50, textAlign: "center" }}>
      The Cold War
    </Big>
    <RedBox size={100} style={{ left: 760, top: 290 }}>
      1945–1991
    </RedBox>
  </AbsoluteFill>
);
