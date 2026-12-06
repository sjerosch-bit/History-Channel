import React from "react";
import { SeriesVideo } from "../series/common";
import { STALINGRAD_SCENES } from "./scenes";
import timings from "./timings.json";

export const StalingradVideo: React.FC = () => (
  <SeriesVideo timings={timings} scenes={STALINGRAD_SCENES} audio="stalingrad/voiceover.mp3" voiceName="Narration (Kokoro, Fable)" />
);
