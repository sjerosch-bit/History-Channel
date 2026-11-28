import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, FONT, GLOW } from "./theme";
import timings from "./timings.json";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** Seconds from the start of `sceneId` until the named word-timed beat. */
export const beat = (sceneId: number, name: keyof typeof timings.beats) =>
  timings.beats[name] - timings.scenes[sceneId - 1].start;

/** 0→1 progress between two times (in seconds, relative to the scene). */
export const useProgress = (startSec: number, durSec: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return interpolate(frame, [startSec * fps, (startSec + durSec) * fps], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.45, 0, 0.2, 1),
  });
};

/** Fades a whole scene in and out at its edges. */
export const SceneFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        opacity: interpolate(
          frame,
          [0, 8, durationInFrames - 8, durationInFrames],
          [0, 1, 1, 0],
          clamp,
        ),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Fades its children in at `at` seconds (relative to the scene) and optionally out. */
export const Appear: React.FC<{
  at?: number;
  out?: number;
  dur?: number;
  rise?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ at = 0, out, dur = 0.6, rise = 16, style, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const inP = interpolate(t, [at, at + dur], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const outP = out === undefined ? 1 : interpolate(t, [out, out + 0.5], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        opacity: inP * outP,
        translate: `0px ${(1 - inP) * rise}px`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Big condensed caption. Words wrapped in *asterisks* are drawn in red. */
export const Caption: React.FC<{
  text: string;
  at?: number;
  out?: number;
  size?: number;
  top?: number;
  bottom?: number;
  left?: number;
  align?: "center" | "left";
  weight?: 500 | 700;
}> = ({ text, at = 0, out, size = 96, top, bottom, left, align = "center", weight = 700 }) => {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  const pos: React.CSSProperties =
    align === "center"
      ? { left: 0, right: 0, textAlign: "center" }
      : { left: left ?? 120, textAlign: "left" };
  return (
    <Appear at={at} out={out} style={{ ...pos, top, bottom }}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: weight,
          fontSize: size,
          lineHeight: 1.05,
          letterSpacing: "0.01em",
          textTransform: "uppercase",
          color: C.white,
          filter: GLOW,
          whiteSpace: "pre-line",
        }}
      >
        {parts.map((p, i) =>
          p.startsWith("*") ? (
            <span key={i} style={{ color: C.red }}>
              {p.slice(1, -1)}
            </span>
          ) : (
            <span key={i}>{p}</span>
          ),
        )}
      </div>
    </Appear>
  );
};

/** Full-frame SVG canvas (1920×1080 user units) with the house glow. */
export const Stage: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  strokeWidth?: number;
}> = ({ children, style, strokeWidth = 4 }) => (
  <svg
    viewBox="0 0 1920 1080"
    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", filter: GLOW, ...style }}
    fill="none"
    stroke={C.white}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

/** A path that draws itself on as `p` goes 0→1. */
export const DrawPath: React.FC<React.SVGProps<SVGPathElement> & { p: number }> = ({
  p,
  ...rest
}) => (
  <path
    pathLength={1}
    strokeDasharray={1}
    strokeDashoffset={1 - p}
    {...rest}
  />
);

export { clamp };
