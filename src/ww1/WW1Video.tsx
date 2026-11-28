import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, Track, staticFile, useVideoConfig } from "remotion";
import { C } from "./theme";
import { TimelineBar } from "./TimelineBar";
import * as S from "./scenes";
import timings from "./timings.json";

// Scene timings come from the whisperX word timings (scripts/make_timings.py).
const T = timings.scenes;

export const WW1Video: React.FC = () => {
  const { fps } = useVideoConfig();
  const f = (n: number) => Math.round(T[n - 1].start * fps);
  const d = (n: number) => Math.round(T[n - 1].end * fps) - Math.round(T[n - 1].start * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Track name="Scenes">
        <Sequence name="01 Hook: wrong turn" from={f(1)} durationInFrames={d(1)}><S.S01WrongTurn /></Sequence>
        <Sequence name="02 Hook: gifts" from={f(2)} durationInFrames={d(2)}><S.S02Gifts /></Sequence>
        <Sequence name="03 Hook: 10:59" from={f(3)} durationInFrames={d(3)}><S.S03Clock /></Sequence>
        <Sequence name="04 Title" from={f(4)} durationInFrames={d(4)}><S.S04Title /></Sequence>
        <Sequence name="05 Sarajevo" from={f(5)} durationInFrames={d(5)}><S.S05Sarajevo /></Sequence>
        <Sequence name="06 Bomb" from={f(6)} durationInFrames={d(6)}><S.S06Bomb /></Sequence>
        <Sequence name="07 Wrong turn" from={f(7)} durationInFrames={d(7)}><S.S07WrongTurnMap /></Sequence>
        <Sequence name="08 Princip" from={f(8)} durationInFrames={d(8)}><S.S08Princip /></Sequence>
        <Sequence name="09 Two shots" from={f(9)} durationInFrames={d(9)}><S.S09Shots /></Sequence>
        <Sequence name="10 Alliances" from={f(10)} durationInFrames={d(10)}><S.S10Alliances /></Sequence>
        <Sequence name="11 Belgium" from={f(11)} durationInFrames={d(11)}><S.S11Belgium /></Sequence>
        <Sequence name="12 Cousins" from={f(12)} durationInFrames={d(12)}><S.S12Cousins /></Sequence>
        <Sequence name="13 The Marne" from={f(13)} durationInFrames={d(13)}><S.S13Marne /></Sequence>
        <Sequence name="14 Western Front" from={f(14)} durationInFrames={d(14)}><S.S14Front /></Sequence>
        <Sequence name="15 Trenches" from={f(15)} durationInFrames={d(15)}><S.S15Trenches /></Sequence>
        <Sequence name="16 Christmas truce" from={f(16)} durationInFrames={d(16)}><S.S16Christmas /></Sequence>
        <Sequence name="17 Gas" from={f(17)} durationInFrames={d(17)}><S.S17Gas /></Sequence>
        <Sequence name="18 Lusitania" from={f(18)} durationInFrames={d(18)}><S.S18Lusitania /></Sequence>
        <Sequence name="19 Verdun" from={f(19)} durationInFrames={d(19)}><S.S19Verdun /></Sequence>
        <Sequence name="20 The Somme" from={f(20)} durationInFrames={d(20)}><S.S20Somme /></Sequence>
        <Sequence name="21 Tanks" from={f(21)} durationInFrames={d(21)}><S.S21Tanks /></Sequence>
        <Sequence name="22 1917" from={f(22)} durationInFrames={d(22)}><S.S22Exhausted /></Sequence>
        <Sequence name="23 Russia" from={f(23)} durationInFrames={d(23)}><S.S23Russia /></Sequence>
        <Sequence name="24 Zimmermann telegram" from={f(24)} durationInFrames={d(24)}><S.S24Telegram /></Sequence>
        <Sequence name="25 USA joins" from={f(25)} durationInFrames={d(25)}><S.S25USWar /></Sequence>
        <Sequence name="26 Spring offensive" from={f(26)} durationInFrames={d(26)}><S.S26Spring /></Sequence>
        <Sequence name="27 Collapse" from={f(27)} durationInFrames={d(27)}><S.S27Collapse /></Sequence>
        <Sequence name="28 Armistice" from={f(28)} durationInFrames={d(28)}><S.S28Armistice /></Sequence>
        <Sequence name="29 Henry Gunther" from={f(29)} durationInFrames={d(29)}><S.S29Gunther /></Sequence>
        <Sequence name="30 Versailles" from={f(30)} durationInFrames={d(30)}><S.S30Versailles /></Sequence>
        <Sequence name="31 Blame" from={f(31)} durationInFrames={d(31)}><S.S31Blame /></Sequence>
        <Sequence name="32 Stats" from={f(32)} durationInFrames={d(32)}><S.S32Stats /></Sequence>
        <Sequence name="33 Hospital" from={f(33)} durationInFrames={d(33)}><S.S33Hospital /></Sequence>
        <Sequence name="34 Hitler + end screen" from={f(34)} durationInFrames={d(34)}><S.S34Hitler /></Sequence>
      </Track>
      <Track name="Overlay">
        <TimelineBar />
      </Track>
      <Track name="Voice">
        <Audio name="Narration (Artaius)" src={staticFile("voiceover.mp3")} />
      </Track>
    </AbsoluteFill>
  );
};
