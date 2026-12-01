import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, Track, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "../ww1/theme";
import * as S from "./scenes";
import timings from "./timings.json";

// Scene timings come from the whisperX word timings (scripts/make_timings.py --config cold/timings_config.py).
const T = timings.scenes;
const St = (n: number) => T[n - 1].start;

/** Year (decimal) shown by the bar at each anchor time. */
const ANCHORS: [number, number][] = [
  [St(5), 1945.4],
  [St(6), 1946.1],
  [St(7), 1948.45],
  [St(9), 1949.6],
  [St(10), 1950.5],
  [St(11), 1957.75],
  [St(12), 1961.6],
  [St(13), 1962.8],
  [St(15), 1963.6],
  [St(16), 1965],
  [St(17), 1969.55],
  [St(18), 1983.7],
  [St(19), 1985],
  [St(20), 1989.85],
  [St(21), 1990.75],
  [St(22), 1991.98],
];

const X0 = 160;
const X1 = 1760;
const Y = 1030;
const Y0 = 1945;
const Y1 = 1992;
const yearX = (y: number) => X0 + ((y - Y0) / (Y1 - Y0)) * (X1 - X0);

/** Thin 1945 → 1991 bar along the bottom that fills as the story advances. */
const TimelineBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const year = interpolate(t, ANCHORS.map((a) => a[0]), ANCHORS.map((a) => a[1]), clamp);
  const visible = interpolate(t, [St(5), St(5) + 1, St(22) - 1, St(22)], [0, 1, 1, 0], clamp);
  if (visible <= 0) return null;
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, opacity: visible }}>
      <line x1={X0} y1={Y} x2={X1} y2={Y} stroke={C.faint} strokeWidth={3} />
      <line x1={X0} y1={Y} x2={yearX(year)} y2={Y} stroke={C.white} strokeWidth={3} />
      <circle cx={yearX(year)} cy={Y} r={7} fill={C.red} />
      {[1945, 1950, 1960, 1970, 1980, 1991].map((y) => (
        <text key={y} x={yearX(y)} y={Y - 16} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={24} fill={year >= y ? C.white : C.dim}>
          {y}
        </text>
      ))}
    </svg>
  );
};

export const ColdWarVideo: React.FC = () => {
  const { fps } = useVideoConfig();
  const f = (n: number) => Math.round(T[n - 1].start * fps);
  const d = (n: number) => Math.round(T[n - 1].end * fps) - Math.round(T[n - 1].start * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Track name="Scenes">
        <Sequence name="01 Hook: wall" from={f(1)} durationInFrames={d(1)}><S.C01Wall /></Sequence>
        <Sequence name="02 Hook: 13 days" from={f(2)} durationInFrames={d(2)}><S.C02Days /></Sequence>
        <Sequence name="03 Hook: computer" from={f(3)} durationInFrames={d(3)}><S.C03Computer /></Sequence>
        <Sequence name="04 Title" from={f(4)} durationInFrames={d(4)}><S.C04Title /></Sequence>
        <Sequence name="05 Two winners" from={f(5)} durationInFrames={d(5)}><S.C05Winners /></Sequence>
        <Sequence name="06 Iron curtain" from={f(6)} durationInFrames={d(6)}><S.C06IronCurtain /></Sequence>
        <Sequence name="07 Berlin blockade" from={f(7)} durationInFrames={d(7)}><S.C07Blockade /></Sequence>
        <Sequence name="08 Airlift + NATO" from={f(8)} durationInFrames={d(8)}><S.C08Airlift /></Sequence>
        <Sequence name="09 The bomb" from={f(9)} durationInFrames={d(9)}><S.C09Bomb /></Sequence>
        <Sequence name="10 Korea" from={f(10)} durationInFrames={d(10)}><S.C10Korea /></Sequence>
        <Sequence name="11 Sputnik" from={f(11)} durationInFrames={d(11)}><S.C11Sputnik /></Sequence>
        <Sequence name="12 Berlin Wall" from={f(12)} durationInFrames={d(12)}><S.C12BerlinWall /></Sequence>
        <Sequence name="13 Cuba" from={f(13)} durationInFrames={d(13)}><S.C13Cuba /></Sequence>
        <Sequence name="14 Arkhipov" from={f(14)} durationInFrames={d(14)}><S.C14Arkhipov /></Sequence>
        <Sequence name="15 Hotline" from={f(15)} durationInFrames={d(15)}><S.C15Hotline /></Sequence>
        <Sequence name="16 Vietnam" from={f(16)} durationInFrames={d(16)}><S.C16Vietnam /></Sequence>
        <Sequence name="17 Moon + warheads" from={f(17)} durationInFrames={d(17)}><S.C17Moon /></Sequence>
        <Sequence name="18 Petrov" from={f(18)} durationInFrames={d(18)}><S.C18Petrov /></Sequence>
        <Sequence name="19 Decline" from={f(19)} durationInFrames={d(19)}><S.C19Decline /></Sequence>
        <Sequence name="20 The mistake" from={f(20)} durationInFrames={d(20)}><S.C20Mistake /></Sequence>
        <Sequence name="21 The end" from={f(21)} durationInFrames={d(21)}><S.C21End /></Sequence>
        <Sequence name="22 Stats" from={f(22)} durationInFrames={d(22)}><S.C22Stats /></Sequence>
        <Sequence name="23 Krikalev + end screen" from={f(23)} durationInFrames={d(23)}><S.C23Krikalev /></Sequence>
      </Track>
      <Track name="Overlay">
        <TimelineBar />
      </Track>
      <Track name="Voice">
        <Audio name="Narration (Kokoro, Fable)" src={staticFile("cold/voiceover.mp3")} />
      </Track>
    </AbsoluteFill>
  );
};
