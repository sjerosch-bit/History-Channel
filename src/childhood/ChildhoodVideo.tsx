import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SeriesVideo } from "../series/common";
import { C, FONT, RED_GLOW } from "../ww1/theme";
import { CHILDHOOD_SCENES } from "./scenes";
import timings from "./timings.json";

/** Year and your age for each scene (null: no tag). Born spring 1928. */
const TAGS: ([string, number | string] | null)[] = [
  null, null, ["1938", 10], ["1939", 11], ["1939", 11], ["1940", 12], ["1940", 12], ["1940", 12],
  ["1941", 13], ["1941", 13], ["1942", 14], ["1943", 14], ["1943", 15], ["1943", 15], ["1943", 15],
  ["1944", 16], ["1945", 16], ["1945", 16], ["1945", 17], ["1945", 17], ["1946", 18], ["1946", 18], ["1948-49", "20-21"], ["1949", 21],
];

/** Small year / age tag with a 1938-1949 progress line, bottom right. */
const YearTag: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const idx = timings.scenes.findIndex((s) => t >= s.start && t < s.end);
  const tag = idx >= 0 ? TAGS[idx] : null;
  if (!tag) return null;
  const sc = timings.scenes[idx];
  const fade = interpolate(t, [sc.start, sc.start + 0.4, sc.end - 0.3, sc.end], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lastEnd = idx === timings.scenes.length - 1 ? timings.audioEnd : Infinity;
  const p = (Number(tag[0].slice(0, 4)) - 1938) / 11;
  return (
    <div style={{ position: "absolute", right: 56, bottom: 40, width: 300, opacity: fade * (t > lastEnd ? 0 : 1), fontFamily: FONT, textAlign: "right" }}>
      <div style={{ color: C.white, fontSize: 40, fontWeight: 600, lineHeight: 1 }}>
        {tag[0]} <span style={{ color: C.red, filter: RED_GLOW }}>· AGE {tag[1]}</span>
      </div>
      <div style={{ position: "relative", height: 4, background: "rgba(242,242,242,0.25)", marginTop: 12 }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: C.red }} />
      </div>
    </div>
  );
};

export const ChildhoodVideo: React.FC = () => (
  <AbsoluteFill>
    <SeriesVideo timings={timings} scenes={CHILDHOOD_SCENES} audio="childhood/voiceover.mp3" voiceName="Narration (Kokoro, Fable)" />
    <YearTag />
  </AbsoluteFill>
);
