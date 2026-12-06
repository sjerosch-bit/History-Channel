import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, Track, staticFile, useVideoConfig } from "remotion";
import { C, FONT } from "../ww1/theme";
import { Appear } from "../ww1/kit";

/** Timings JSON as written by scripts/make_timings.py. */
export type Timings = {
  audioEnd: number;
  total: number;
  scenes: { id: number; start: number; end: number; cue: string }[];
  beats: Record<string, number>;
};

/** Returns beat(sceneId, name): seconds from the scene's start to that word-timed beat. */
export const makeBeat =
  <T extends Timings>(timings: T) =>
  (sceneId: number, name: keyof T["beats"] & string) => {
    const b = timings.beats[name];
    if (b === undefined) throw new Error(`Unknown beat: ${name}`);
    return b - timings.scenes[sceneId - 1].start;
  };

/** Seconds into the last scene when the end card should appear. */
export const endCardAt = (timings: Timings) =>
  timings.audioEnd - timings.scenes[timings.scenes.length - 1].start + 0.4;

/** "NEXT" end-screen card for the following episode. */
export const EndCard: React.FC<{ at: number; title: string }> = ({ at, title }) => (
  <>
    <Appear at={at} style={{ left: 0, right: 0, top: 130, textAlign: "center" }}>
      <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 48, color: C.white, letterSpacing: "0.2em" }}>NEXT</div>
    </Appear>
    <Appear at={at + 0.3} style={{ left: 520, top: 230, width: 880, height: 450 }}>
      <div
        style={{
          width: 880,
          height: 450,
          border: `4px solid ${C.white}`,
          borderRadius: 16,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          boxSizing: "border-box",
          textAlign: "center",
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 92, color: C.white, lineHeight: 1 }}>{title.toUpperCase()}</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 72, color: C.red, marginTop: 12 }}>EXPLAINED</div>
      </div>
    </Appear>
  </>
);

/**
 * A whole episode: one scene per entry in `scenes`, timed from `timings`,
 * plus the narration. The scene list is one template, so it is generated.
 */
export const SeriesVideo: React.FC<{
  timings: Timings;
  scenes: { name: string; Component: React.FC }[];
  audio: string;
  voiceName: string;
}> = ({ timings, scenes, audio, voiceName }) => {
  const { fps } = useVideoConfig();
  const T = timings.scenes;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Track name="Scenes">
        {scenes.map(({ name, Component }, i) => {
          const from = Math.round(T[i].start * fps);
          const to = Math.round(T[i].end * fps);
          return (
            <Sequence key={name} name={`${String(i + 1).padStart(2, "0")} ${name}`} from={from} durationInFrames={to - from}>
              <Component />
            </Sequence>
          );
        })}
      </Track>
      <Track name="Voice">
        <Audio name={voiceName} src={staticFile(audio)} />
      </Track>
    </AbsoluteFill>
  );
};
