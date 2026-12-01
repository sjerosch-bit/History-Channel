import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT, GLOW, RED_GLOW } from "../ww1/theme";
import { Stage } from "../ww1/kit";
import * as I from "../ww1/icons";
import * as V from "./icons4";

/**
 * YouTube thumbnails for "The Plot to Kill Hitler Explained".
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

/** A: so close — the briefcase beside the table support. */
export const VKThumbClose: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Stage strokeWidth={18} style={{ filter: GLOW }}>
      <path d="M980 300 L1900 300 M1080 300 L1080 1080 M1260 300 L1260 1080" />
      <rect x={1080} y={300} width={180} height={780} fill="rgba(242,242,242,0.10)" />
    </Stage>
    <Stage strokeWidth={22} style={{ filter: RED_GLOW }}>
      <V.Briefcase x={1300} y={560} s={5.6} color={C.red} />
    </Stage>
    <Big size={290} style={{ left: 70, top: 120 }}>
      So
      <br />
      <span style={{ color: C.red }}>close</span>
    </Big>
    <RedBox size={96} style={{ left: 76, bottom: 110 }}>
      20 JULY 1944
    </RedBox>
  </AbsoluteFill>
);

/** B: 12:42 on a red clock. */
export const VKThumbClock: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <div style={{ position: "absolute", left: 1000, top: 40, width: 1000, height: 1000, borderRadius: "50%", background: "radial-gradient(circle, rgba(229,50,45,0.30), rgba(229,50,45,0) 62%)" }} />
    <Stage strokeWidth={22} style={{ filter: RED_GLOW }}>
      <I.Clock x={1100} y={120} s={8.4} hour={12} minute={42} color={C.red} />
    </Stage>
    <Big size={250} style={{ left: 70, top: 110 }}>
      Kill
      <br />
      <span style={{ color: C.red }}>Hitler</span>
    </Big>
    <RedBox size={96} style={{ left: 76, bottom: 110 }}>
      20 JULY 1944
    </RedBox>
  </AbsoluteFill>
);

/** C: classic title + date box + briefcase. */
export const VKThumbClassic: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Stage strokeWidth={18} style={{ filter: RED_GLOW }}>
      <V.Briefcase x={1240} y={360} s={6.2} color={C.red} />
    </Stage>
    <Big size={200} style={{ left: 70, top: 110 }}>
      The plot
      <br />
      to kill
      <br />
      Hitler
    </Big>
    <RedBox size={96} style={{ left: 76, bottom: 110 }}>
      20 JULY 1944
    </RedBox>
  </AbsoluteFill>
);
