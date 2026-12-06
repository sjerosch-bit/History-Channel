import React from "react";
import { SeriesVideo } from "../series/common";
import { FRANCE_SCENES } from "./scenes";
import timings from "./timings.json";

export const FranceVideo: React.FC = () => (
  <SeriesVideo timings={timings} scenes={FRANCE_SCENES} audio="france/voiceover.mp3" voiceName="Narration (Kokoro, Fable)" />
);
