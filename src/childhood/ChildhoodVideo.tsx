import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, Track, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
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

/**
 * Shot list: a hard cut at every scene start and every word-timed beat
 * (at least 2.5 s apart), plus extra cuts so that no shot lasts longer than 7 s.
 */
const MAX_SHOT = 7;
const MIN_GAP = 2.5;
const CUTS: number[] = (() => {
  const raw = [
    ...timings.scenes.map((s) => s.start),
    ...Object.values(timings.beats as Record<string, number>),
  ].sort((a, b) => a - b);
  const kept: number[] = [];
  for (const c of raw) {
    const isSceneStart = timings.scenes.some((s) => Math.abs(s.start - c) < 0.01);
    if (!kept.length || c - kept[kept.length - 1] >= MIN_GAP) kept.push(c);
    else if (isSceneStart) kept[kept.length - 1] = c;
  }
  const out: number[] = [];
  const edges = [...kept, timings.total];
  for (let i = 0; i < kept.length; i++) {
    const gap = edges[i + 1] - edges[i];
    const n = Math.ceil(gap / MAX_SHOT);
    for (let j = 0; j < n; j++) out.push(edges[i] + (gap * j) / n);
  }
  return out;
})();

/**
 * Tinted backgrounds. Neighbouring shots differ in hue, in where the glow sits
 * and in brightness, so every cut reads clearly as a new picture.
 */
const BACKGROUNDS = [
  "radial-gradient(ellipse at 30% 40%, #7a1f18 0%, #2c0b08 55%, #0b0303 100%)",
  "radial-gradient(ellipse at 70% 60%, #2e4566 0%, #111a28 55%, #04060a 100%)",
  "radial-gradient(ellipse at 50% 30%, #6b4e22 0%, #261b0c 55%, #090603 100%)",
  "radial-gradient(ellipse at 40% 70%, #1d554e 0%, #0b211e 55%, #030807 100%)",
  "radial-gradient(ellipse at 60% 50%, #4a2c5a 0%, #1b1022 55%, #07040a 100%)",
];
/** First shot: the burning city, lit by the fire from below. */
const FIRST_BACKGROUND = "radial-gradient(ellipse at 50% 80%, #c2401f 0%, #5a160e 45%, #1a0604 100%)";

/** Camera per shot: [scale at start, scale at end, transform origin]. */
const MOVES: [number, number, string][] = [
  [1.0, 1.07, "50% 50%"],
  [1.12, 1.03, "30% 40%"],
  [1.02, 1.1, "70% 55%"],
  [1.1, 1.01, "50% 65%"],
];

const useShot = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let k = 0;
  while (k + 1 < CUTS.length && CUTS[k + 1] <= t) k++;
  const start = CUTS[k];
  const end = k + 1 < CUTS.length ? CUTS[k + 1] : timings.total;
  return { k, p: (t - start) / Math.max(0.001, end - start) };
};

export const ChildhoodVideo: React.FC = () => {
  const { fps } = useVideoConfig();
  const { k, p } = useShot();
  const [s0, s1, origin] = MOVES[k % MOVES.length];
  const scale = s0 + (s1 - s0) * p;
  const T = timings.scenes;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <AbsoluteFill style={{ background: k === 0 ? FIRST_BACKGROUND : BACKGROUNDS[k % BACKGROUNDS.length] }} />
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: origin }}>
        <Track name="Scenes">
          {CHILDHOOD_SCENES.map(({ name, Component }, i) => {
            const from = Math.round(T[i].start * fps);
            const to = Math.round(T[i].end * fps);
            return (
              <Sequence key={name} name={`${String(i + 1).padStart(2, "0")} ${name}`} from={from} durationInFrames={to - from}>
                <Component />
              </Sequence>
            );
          })}
        </Track>
      </AbsoluteFill>
      <YearTag />
      <Track name="Voice">
        <Audio name="Narration (Kokoro, Fable)" src={staticFile("childhood/voiceover.mp3")} />
      </Track>
    </AbsoluteFill>
  );
};
