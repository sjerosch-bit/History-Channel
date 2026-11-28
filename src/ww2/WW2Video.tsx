import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, Track, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "../ww1/theme";
import * as S from "./scenes";
import timings from "./timings.json";

// Scene timings come from the whisperX word timings (scripts/make_timings.py --config ww2/timings_config.py).
const T = timings.scenes;
const St = (n: number) => T[n - 1].start;

/** Year (decimal) shown by the bar at each anchor time. */
const ANCHORS: [number, number][] = [
  [St(10), 1939.67],
  [St(11), 1939.9],
  [St(12), 1940.4],
  [St(14), 1940.6],
  [St(15), 1941.47],
  [St(16), 1941.93],
  [St(18), 1942.45],
  [St(19), 1942.9],
  [St(22), 1944.43],
  [St(23), 1944.95],
  [St(24), 1945.05],
  [St(26), 1945.4],
  [St(27), 1945.6],
  [St(29), 1945.67],
];

const X0 = 160;
const X1 = 1760;
const Y = 1030;
const yearX = (y: number) => X0 + ((y - 1939) / (1946 - 1939)) * (X1 - X0);

/** Thin 1939 → 1945 bar along the bottom that fills as the story advances. */
const TimelineBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const year = interpolate(t, ANCHORS.map((a) => a[0]), ANCHORS.map((a) => a[1]), clamp);
  const visible = interpolate(t, [St(10), St(10) + 1, St(30) - 1, St(30)], [0, 1, 1, 0], clamp);
  if (visible <= 0) return null;
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, opacity: visible }}>
      <line x1={X0} y1={Y} x2={X1} y2={Y} stroke={C.faint} strokeWidth={3} />
      <line x1={X0} y1={Y} x2={yearX(year)} y2={Y} stroke={C.white} strokeWidth={3} />
      <circle cx={yearX(year)} cy={Y} r={7} fill={C.red} />
      {[1939, 1940, 1941, 1942, 1943, 1944, 1945].map((y) => (
        <text key={y} x={yearX(y + 0.5)} y={Y - 16} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={24} fill={year >= y ? C.white : C.dim}>
          {y}
        </text>
      ))}
    </svg>
  );
};

export const WW2Video: React.FC = () => {
  const { fps } = useVideoConfig();
  const f = (n: number) => Math.round(T[n - 1].start * fps);
  const d = (n: number) => Math.round(T[n - 1].end * fps) - Math.round(T[n - 1].start * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Track name="Scenes">
        <Sequence name="01 Hook: painter" from={f(1)} durationInFrames={d(1)}><S.W01Painter /></Sequence>
        <Sequence name="02 Hook: code" from={f(2)} durationInFrames={d(2)}><S.W02Code /></Sequence>
        <Sequence name="03 Hook: two cities" from={f(3)} durationInFrames={d(3)}><S.W03Cities /></Sequence>
        <Sequence name="04 Title" from={f(4)} durationInFrames={d(4)}><S.W04Title /></Sequence>
        <Sequence name="05 Vienna" from={f(5)} durationInFrames={d(5)}><S.W05Vienna /></Sequence>
        <Sequence name="06 Chancellor" from={f(6)} durationInFrames={d(6)}><S.W06Chancellor /></Sequence>
        <Sequence name="07 Munich" from={f(7)} durationInFrames={d(7)}><S.W07Munich /></Sequence>
        <Sequence name="08 Nazi-Soviet pact" from={f(8)} durationInFrames={d(8)}><S.W08Pact /></Sequence>
        <Sequence name="09 Gleiwitz" from={f(9)} durationInFrames={d(9)}><S.W09Gleiwitz /></Sequence>
        <Sequence name="10 Poland" from={f(10)} durationInFrames={d(10)}><S.W10Poland /></Sequence>
        <Sequence name="11 Ardennes" from={f(11)} durationInFrames={d(11)}><S.W11Ardennes /></Sequence>
        <Sequence name="12 Dunkirk" from={f(12)} durationInFrames={d(12)}><S.W12Dunkirk /></Sequence>
        <Sequence name="13 Same carriage" from={f(13)} durationInFrames={d(13)}><S.W13Carriage /></Sequence>
        <Sequence name="14 Britain alone" from={f(14)} durationInFrames={d(14)}><S.W14Britain /></Sequence>
        <Sequence name="15 Barbarossa" from={f(15)} durationInFrames={d(15)}><S.W15Barbarossa /></Sequence>
        <Sequence name="16 Pearl Harbor" from={f(16)} durationInFrames={d(16)}><S.W16PearlHarbor /></Sequence>
        <Sequence name="17 Holocaust" from={f(17)} durationInFrames={d(17)}><S.W17Holocaust /></Sequence>
        <Sequence name="18 Midway" from={f(18)} durationInFrames={d(18)}><S.W18Midway /></Sequence>
        <Sequence name="19 Stalingrad" from={f(19)} durationInFrames={d(19)}><S.W19Stalingrad /></Sequence>
        <Sequence name="20 Enigma" from={f(20)} durationInFrames={d(20)}><S.W20Enigma /></Sequence>
        <Sequence name="21 Fake army" from={f(21)} durationInFrames={d(21)}><S.W21FakeArmy /></Sequence>
        <Sequence name="22 D-Day" from={f(22)} durationInFrames={d(22)}><S.W22DDay /></Sequence>
        <Sequence name="23 Bulge" from={f(23)} durationInFrames={d(23)}><S.W23Bulge /></Sequence>
        <Sequence name="24 Squeeze" from={f(24)} durationInFrames={d(24)}><S.W24Squeeze /></Sequence>
        <Sequence name="25 Bunker / VE Day" from={f(25)} durationInFrames={d(25)}><S.W25Bunker /></Sequence>
        <Sequence name="26 Pacific" from={f(26)} durationInFrames={d(26)}><S.W26Pacific /></Sequence>
        <Sequence name="27 Hiroshima" from={f(27)} durationInFrames={d(27)}><S.W27Hiroshima /></Sequence>
        <Sequence name="28 USS Missouri" from={f(28)} durationInFrames={d(28)}><S.W28Missouri /></Sequence>
        <Sequence name="29 Onoda" from={f(29)} durationInFrames={d(29)}><S.W29Onoda /></Sequence>
        <Sequence name="30 Stats" from={f(30)} durationInFrames={d(30)}><S.W30Stats /></Sequence>
        <Sequence name="31 Cold War + end screen" from={f(31)} durationInFrames={d(31)}><S.W31ColdWar /></Sequence>
      </Track>
      <Track name="Overlay">
        <TimelineBar />
      </Track>
      <Track name="Voice">
        <Audio name="Narration (Kokoro, George)" src={staticFile("ww2/voiceover.mp3")} />
      </Track>
    </AbsoluteFill>
  );
};
