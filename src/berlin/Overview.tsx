import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { FONT } from "../ww1/theme";
import { BallHead } from "./BallHead";

/** Design preview stills for the next video ("What Life Was Like in Berlin, 1945"). */

// Permanent Marker (Google Fonts, Apache License 2.0), bundled in public/fonts.
export const BRUSH = "Permanent Marker";
loadFont({ family: BRUSH, url: staticFile("fonts/PermanentMarker.woff2") });

const Bg: React.FC<{ src: string; blur?: number; dim?: number; zoom?: number }> = ({ src, blur = 0, dim = 0, zoom = 1 }) => (
  <AbsoluteFill>
    <Img
      src={staticFile(`berlin/bg/${src}`)}
      style={{ width: "100%", height: "100%", objectFit: "cover", filter: `blur(${blur}px) brightness(${1 - dim})`, transform: `scale(${zoom})` }}
    />
  </AbsoluteFill>
);

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      {children}
    </svg>
  </AbsoluteFill>
);

/** Red hand-painted place / date title, like a brush stroke over the picture. */
export const BrushTitle: React.FC<{ text: string; size?: number; top?: number }> = ({ text, size = 260, top = 360 }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top,
      textAlign: "center",
      fontFamily: BRUSH,
      fontSize: size,
      color: "#ff1e12",
      letterSpacing: "0.02em",
      whiteSpace: "nowrap",
      textShadow: "0 0 30px rgba(0,0,0,0.6)",
    }}
  >
    {text}
  </div>
);

/** Close-up: a mother in a ruined street, a soldier passing behind her. */
export const BerlinFrameStreet: React.FC = () => (
  <AbsoluteFill>
    <Bg src="street_ruined.png" blur={5} />
    <Stage>
      <BallHead x={1450} y={640} s={0.55} e="angry" hat="helmet" body="#5a5f48" rifle scarf={false} flip />
      <BallHead x={720} y={560} s={1.35} e="worried" hat="headscarf" body="#4a5a6e" look={1} />
    </Stage>
  </AbsoluteFill>
);

/** Air-raid cellar: a boy and his mother look up at the ceiling. */
export const BerlinFrameCellar: React.FC = () => (
  <AbsoluteFill>
    <Bg src="cellar2.png" />
    <Stage>
      <BallHead x={1250} y={560} s={0.95} e="sad" hat="headscarf" body="#4a5a6e" look={-1} />
      <BallHead x={720} y={620} s={1.0} e="scared" hat="flatcap" body="#6b4b3a" look={0.6} />
    </Stage>
  </AbsoluteFill>
);

/** Chapter / place card: red brush title over a dimmed background. */
export const BerlinFrameTitle: React.FC = () => (
  <AbsoluteFill>
    <Bg src="street_ruined.png" dim={0.45} />
    <BrushTitle text="BERLIN, APRIL 1945" size={150} top={420} />
  </AbsoluteFill>
);

/** Kitchen: the boy alone at the table, very close. */
export const BerlinFrameKitchen: React.FC = () => (
  <AbsoluteFill>
    <Bg src="kitchen.png" blur={3} zoom={1.05} />
    <Stage>
      <BallHead x={960} y={700} s={1.9} e="sad" hat="flatcap" body="#6b4b3a" />
    </Stage>
  </AbsoluteFill>
);

/** Character sheet: the cast and the expressions. */
export const BerlinCast: React.FC = () => {
  const cast: [string, React.ComponentProps<typeof BallHead>][] = [
    ["Boy (main character)", { x: 0, y: 0, e: "neutral", hat: "flatcap", body: "#6b4b3a" }],
    ["Mother", { x: 0, y: 0, e: "worried", hat: "headscarf", body: "#4a5a6e" }],
    ["Soldier", { x: 0, y: 0, e: "angry", hat: "helmet", body: "#5a5f48", rifle: true, scarf: false }],
    ["Officer", { x: 0, y: 0, e: "smirk", hat: "cap", body: "#5a5f48", scarf: false }],
    ["Old man", { x: 0, y: 0, e: "sad", hat: "none", body: "#55504a" }],
  ];
  const faces: React.ComponentProps<typeof BallHead>["e"][] = ["neutral", "worried", "scared", "angry", "smirk", "sad", "shocked"];
  return (
    <AbsoluteFill style={{ backgroundColor: "#e9e2d3" }}>
      <Stage>
        {cast.map(([, p], i) => (
          <BallHead key={i} {...p} x={220 + i * 370} y={300} s={0.55} />
        ))}
        {faces.map((e, i) => (
          <BallHead key={e} x={160 + i * 265} y={860} s={0.42} e={e} scarf={false} />
        ))}
      </Stage>
      {cast.map(([label], i) => (
        <div key={label} style={{ position: "absolute", left: 220 + i * 370 - 170, width: 340, top: 30, textAlign: "center", fontFamily: FONT, fontSize: 40, color: "#141414" }}>
          {label}
        </div>
      ))}
    </AbsoluteFill>
  );
};

/** Thumbnail mock-up: frightened boy, ruins, short yellow headline. */
export const BerlinThumb: React.FC = () => (
  <AbsoluteFill>
    <Bg src="street_ruined.png" />
    <Stage>
      <BallHead x={520} y={560} s={1.55} e="shocked" hat="flatcap" body="#6b4b3a" look={1} />
      <g fontFamily={FONT} fontWeight={700} textAnchor="middle" fill="#ffd21f" stroke="#141414" strokeLinejoin="round" paintOrder="stroke fill">
        <text x={1380} y={300} fontSize={165} strokeWidth={26}>THE RUSSIANS</text>
        <text x={1380} y={480} fontSize={165} strokeWidth={26}>ARE COMING</text>
      </g>
    </Stage>
  </AbsoluteFill>
);
