import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT, GLOW, RED_GLOW } from "./theme";
import { Stage } from "./kit";
import * as I from "./icons";
import { WESTERN_FRONT, WorldMap } from "./map";

/**
 * YouTube thumbnails for "World War One Explained".
 * Laid out at 1920×1080; render at scale 2/3 for 1280×720.
 */

const Big: React.FC<{
  children: React.ReactNode;
  size: number;
  style?: React.CSSProperties;
}> = ({ children, size, style }) => (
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
      letterSpacing: "0.005em",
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

/** A: frozen 10:59 clock. */
export const ThumbClock: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Stage strokeWidth={3} style={{ opacity: 0.55 }}>
      <g transform="translate(-200 -300) scale(1.5)">
        <WorldMap view="west" />
      </g>
    </Stage>
    <Stage strokeWidth={22} style={{ filter: RED_GLOW }}>
      <circle cx={1560} cy={560} r={470} fill="rgba(0,0,0,0.85)" stroke="none" />
      <circle cx={1560} cy={560} r={470} fill="rgba(229,50,45,0.14)" stroke="none" />
      <I.Clock x={1120} y={120} s={8.8} hour={10} minute={59} color={C.red} />
    </Stage>
    <Big size={270} style={{ left: 70, top: 110 }}>
      World
      <br />
      War One
    </Big>
    <RedBox size={130} style={{ left: 76, top: 650 }}>
      1914–1918
    </RedBox>
  </AbsoluteFill>
);

/** B: the wrong turn that started it. */
export const ThumbWrongTurn: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Big size={230} style={{ left: 0, right: 0, top: 30, textAlign: "center" }}>
      One <span style={{ color: C.red }}>wrong</span> turn
    </Big>
    <Stage strokeWidth={3} style={{ opacity: 0.35 }}>
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d={`M${i * 170 - 40} 260 L${i * 170 - 40} 1080 M0 ${300 + i * 70} L1920 ${300 + i * 70}`} />
      ))}
    </Stage>
    <Stage strokeWidth={14} style={{ filter: GLOW }}>
      <path d="M0 640 L640 640 L640 260 M1280 260 L1280 640 L1920 640 M0 1040 L1920 1040" fill="none" />
      <rect x={0} y={652} width={1920} height={376} fill="#000" stroke="none" />
      <rect x={652} y={260} width={616} height={400} fill="#000" stroke="none" />
      <path d="M0 640 L640 640 L640 260 M1280 260 L1280 640 L1920 640 M0 1040 L1920 1040" />
      <g transform="translate(960 660) rotate(-58)">
        <I.Car x={-300} y={-300} s={6} />
      </g>
    </Stage>
    <Stage strokeWidth={26} style={{ filter: RED_GLOW }}>
      <I.Cross x={1380} y={260} s={3.6} color={C.red} />
    </Stage>
    <RedBox size={96} style={{ left: 90, bottom: 110 }}>
      WORLD WAR ONE
    </RedBox>
  </AbsoluteFill>
);

/** C: classic history format, title + date box + Western Front map. */
export const ThumbMap: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Stage strokeWidth={4}>
      <g transform="translate(-60 -360) scale(1.55)">
        <WorldMap view="west" baseOpacity={1} fills={{ Germany: "rgba(242,242,242,0.10)", France: "rgba(242,242,242,0.06)" }} strokes={{ Germany: C.white, France: C.white }}>
          {(proj) => {
            const d = WESTERN_FRONT.map((p, i) => `${i ? "L" : "M"}${(proj(p) ?? [0, 0]).join(" ")}`).join(" ");
            return <path d={d} stroke={C.red} strokeWidth={16} style={{ filter: RED_GLOW }} />;
          }}
        </WorldMap>
      </g>
    </Stage>
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 38%, rgba(0,0,0,0) 62%)",
      }}
    />
    <Big size={230} style={{ left: 90, top: 140 }}>
      World
      <br />
      War One
    </Big>
    <RedBox size={110} style={{ left: 96, top: 640 }}>
      1914–1918
    </RedBox>
  </AbsoluteFill>
);
