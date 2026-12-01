import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, Track, staticFile, useVideoConfig } from "remotion";
import { C } from "../ww1/theme";
import * as S from "./scenes";
import timings from "./timings.json";

// Scene timings come from the whisperX word timings (scripts/make_timings.py --config valkyrie/timings_config.py).
const T = timings.scenes;

export const ValkyrieVideo: React.FC = () => {
  const { fps } = useVideoConfig();
  const f = (n: number) => Math.round(T[n - 1].start * fps);
  const d = (n: number) => Math.round(T[n - 1].end * fps) - Math.round(T[n - 1].start * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Track name="Scenes">
        <Sequence name="01 Hook: bottles" from={f(1)} durationInFrames={d(1)}><S.V01Bottles /></Sequence>
        <Sequence name="02 Hook: briefcase" from={f(2)} durationInFrames={d(2)}><S.V02Briefcase /></Sequence>
        <Sequence name="03 Hook: phone" from={f(3)} durationInFrames={d(3)}><S.V03Phone /></Sequence>
        <Sequence name="04 Title" from={f(4)} durationInFrames={d(4)}><S.V04Title /></Sequence>
        <Sequence name="05 Tresckow's bomb" from={f(5)} durationInFrames={d(5)}><S.V05FirstBomb /></Sequence>
        <Sequence name="06 The museum" from={f(6)} durationInFrames={d(6)}><S.V06Museum /></Sequence>
        <Sequence name="07 Stauffenberg" from={f(7)} durationInFrames={d(7)}><S.V07Stauffenberg /></Sequence>
        <Sequence name="08 Replacement Army" from={f(8)} durationInFrames={d(8)}><S.V08Replacement /></Sequence>
        <Sequence name="09 Valkyrie" from={f(9)} durationInFrames={d(9)}><S.V09Valkyrie /></Sequence>
        <Sequence name="10 Running out of time" from={f(10)} durationInFrames={d(10)}><S.V10Running /></Sequence>
        <Sequence name="11 Wolf's Lair" from={f(11)} durationInFrames={d(11)}><S.V11WolfsLair /></Sequence>
        <Sequence name="12 The wooden hut" from={f(12)} durationInFrames={d(12)}><S.V12Hut /></Sequence>
        <Sequence name="13 The briefcase" from={f(13)} durationInFrames={d(13)}><S.V13Moved /></Sequence>
        <Sequence name="14 12:42" from={f(14)} durationInFrames={d(14)}><S.V14Explosion /></Sequence>
        <Sequence name="15 Back to Berlin" from={f(15)} durationInFrames={d(15)}><S.V15Berlin /></Sequence>
        <Sequence name="16 The phone call" from={f(16)} durationInFrames={d(16)}><S.V16PhoneCall /></Sequence>
        <Sequence name="17 Paris" from={f(17)} durationInFrames={d(17)}><S.V17Paris /></Sequence>
        <Sequence name="18 The courtyard" from={f(18)} durationInFrames={d(18)}><S.V18Courtyard /></Sequence>
        <Sequence name="19 Revenge" from={f(19)} durationInFrames={d(19)}><S.V19Revenge /></Sequence>
        <Sequence name="20 Rommel" from={f(20)} durationInFrames={d(20)}><S.V20Rommel /></Sequence>
        <Sequence name="21 Nine more months" from={f(21)} durationInFrames={d(21)}><S.V21NineMonths /></Sequence>
        <Sequence name="22 Memorial" from={f(22)} durationInFrames={d(22)}><S.V22Memorial /></Sequence>
        <Sequence name="23 Trousers + end screen" from={f(23)} durationInFrames={d(23)}><S.V23Trousers /></Sequence>
      </Track>
      <Track name="Voice">
        <Audio name="Narration (Kokoro, Fable)" src={staticFile("valkyrie/voiceover.mp3")} />
      </Track>
    </AbsoluteFill>
  );
};
