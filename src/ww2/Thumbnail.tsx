import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT, GLOW, RED_GLOW } from "../ww1/theme";
import { Stage } from "../ww1/kit";
import * as I from "../ww1/icons";
import * as J from "./icons2";
import { PLACES, WorldMap } from "../ww1/map";

/**
 * YouTube thumbnails for "World War 2 Explained".
 * Laid out at 1920×1080; render at scale 2/3 for 1280×720.
 * Built on the vidIQ feedback from the WW1 thumbnails: fill the frame,
 * one huge subject, big two-colour text.
 */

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

/** A: mushroom cloud. */
export const W2ThumbAtomic: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Stage strokeWidth={3} style={{ opacity: 0.45 }}>
      <g transform="translate(-260 -260) scale(1.45)">
        <WorldMap view="europe" />
      </g>
    </Stage>
    <div
      style={{
        position: "absolute",
        left: 1000,
        top: 40,
        width: 1000,
        height: 1000,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(229,50,45,0.35), rgba(229,50,45,0) 65%)",
      }}
    />
    <Stage strokeWidth={16} style={{ filter: RED_GLOW }}>
      <J.AtomCloud x={1060} y={70} s={9.4} color={C.white} />
    </Stage>
    <Big size={260} style={{ left: 70, top: 120 }}>
      World
      <br />
      War Two
    </Big>
    <RedBox size={130} style={{ left: 76, top: 650 }}>
      1939–1945
    </RedBox>
  </AbsoluteFill>
);

/** B: it was staged. */
export const W2ThumbStaged: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Stage strokeWidth={18} style={{ filter: GLOW }}>
      <J.RadioMast x={1080} y={150} s={9.2} />
    </Stage>
    <Stage style={{ filter: RED_GLOW }}>
      <I.Burst x={1300} y={720} s={3.4} color={C.red} fill={C.red} />
    </Stage>
    <Big size={230} style={{ left: 70, top: 90 }}>
      It was
      <br />
      <span style={{ color: C.red }}>staged</span>
    </Big>
    <RedBox size={100} style={{ left: 76, bottom: 110 }}>
      WORLD WAR TWO
    </RedBox>
  </AbsoluteFill>
);

/** C: classic map, arrows closing on Berlin. */
export const W2ThumbMap: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Stage strokeWidth={4}>
      <g transform="translate(-40 -120) scale(1.25)">
        <WorldMap view="europe" fills={{ Germany: "rgba(229,50,45,0.55)" }} strokes={{ Germany: C.white }}>
          {(proj) => {
            const [bx, by] = proj([PLACES.berlin[0], PLACES.berlin[1]]) ?? [0, 0];
            const from = (p: [number, number]) => proj(p) ?? [0, 0];
            const [wx, wy] = from([-1, 49.3]);
            const [ex, ey] = from([33, 53]);
            return (
              <g strokeWidth={22} strokeLinecap="round" style={{ filter: GLOW }}>
                <path d={`M${wx} ${wy} Q${(wx + bx) / 2} ${wy - 120} ${bx - 40} ${by + 10}`} />
                <path d={`M${ex} ${ey} Q${(ex + bx) / 2} ${ey - 120} ${bx + 40} ${by}`} />
              </g>
            );
          }}
        </WorldMap>
      </g>
    </Stage>
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(90deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.85) 30%, rgba(0,0,0,0) 55%)",
      }}
    />
    <Big size={230} style={{ left: 70, top: 140 }}>
      World
      <br />
      War Two
    </Big>
    <RedBox size={110} style={{ left: 76, top: 640 }}>
      1939–1945
    </RedBox>
  </AbsoluteFill>
);
