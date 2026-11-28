import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "./theme";
import timings from "./timings.json";

const S = (n: number) => timings.scenes[n - 1].start;

/** Year (decimal) shown by the bar at each anchor time. */
const ANCHORS: [number, number][] = [
  [S(5), 1914.49],
  [S(13), 1914.7],
  [S(17), 1915.3],
  [S(19), 1916.1],
  [S(22), 1917.0],
  [S(26), 1918.2],
  [S(28), 1918.86],
  [S(30), 1918.99],
];

const X0 = 160;
const X1 = 1760;
const Y = 1030;
const yearX = (y: number) => X0 + ((y - 1914) / (1919 - 1914)) * (X1 - X0);

/** Thin 1914 → 1918 bar along the bottom that fills as the story advances. */
export const TimelineBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const year = interpolate(
    t,
    ANCHORS.map((a) => a[0]),
    ANCHORS.map((a) => a[1]),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const visible = interpolate(
    t,
    [S(5), S(5) + 1, S(32) - 1, S(32)],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  if (visible <= 0) return null;
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, opacity: visible }}>
      <line x1={X0} y1={Y} x2={X1} y2={Y} stroke={C.faint} strokeWidth={3} />
      <line x1={X0} y1={Y} x2={yearX(year)} y2={Y} stroke={C.white} strokeWidth={3} />
      <circle cx={yearX(year)} cy={Y} r={7} fill={C.red} />
      {[1914, 1915, 1916, 1917, 1918].map((y) => (
        <text
          key={y}
          x={yearX(y + 0.5)}
          y={Y - 16}
          textAnchor="middle"
          fontFamily={FONT}
          fontWeight={500}
          fontSize={24}
          fill={year >= y ? C.white : C.dim}
        >
          {y}
        </text>
      ))}
    </svg>
  );
};
