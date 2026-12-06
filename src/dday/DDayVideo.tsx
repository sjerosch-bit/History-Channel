import React from "react";
import { SeriesVideo } from "../series/common";
import { DDAY_SCENES } from "./scenes";
import timings from "./timings.json";

export const DDayVideo: React.FC = () => (
  <SeriesVideo timings={timings} scenes={DDAY_SCENES} audio="dday/voiceover.mp3" voiceName="Narration (Kokoro, Fable)" />
);
