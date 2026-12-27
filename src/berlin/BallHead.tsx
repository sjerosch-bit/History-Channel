import React from "react";

/**
 * Our own "ball-head" figure for the animated "What life was like" videos:
 * a big white round head with a thick ink outline, a few strokes for the face,
 * a coloured torso and thick ink limbs. Channel signature: a small red scarf.
 * Drawn in a 400×700 box around (0,0) = centre of the head.
 */

export type Expression = "neutral" | "worried" | "scared" | "angry" | "smirk" | "sad" | "shocked";
export type Hat = "none" | "helmet" | "cap" | "flatcap" | "headscarf";

const INK = "#141414";

const Face: React.FC<{ e: Expression; look: number }> = ({ e, look }) => {
  const lx = look * 14;
  const brows: Record<Expression, [string, string]> = {
    neutral: ["M-95 -40 L-35 -42", "M35 -42 L95 -40"],
    worried: ["M-100 -30 C-80 -55 -55 -62 -30 -58", "M30 -58 C55 -62 80 -55 100 -30"],
    scared: ["M-100 -50 C-80 -80 -50 -85 -30 -78", "M30 -78 C50 -85 80 -80 100 -50"],
    angry: ["M-100 -60 L-30 -35", "M30 -35 L100 -60"],
    smirk: ["M-100 -45 C-75 -60 -50 -58 -30 -48", "M30 -55 L100 -55"],
    sad: ["M-100 -35 C-75 -55 -50 -60 -30 -62", "M30 -62 C50 -60 75 -55 100 -35"],
    shocked: ["M-100 -70 C-80 -95 -50 -95 -30 -85", "M30 -85 C50 -95 80 -95 100 -70"],
  };
  const mouth: Record<Expression, React.ReactNode> = {
    neutral: <path d="M-35 75 L35 75" />,
    worried: <path d="M-40 85 C-15 65 15 65 40 85" />,
    scared: <ellipse cx={0} cy={80} rx={26} ry={32} fill={INK} />,
    angry: <path d="M-45 85 C-15 65 15 65 45 85" />,
    smirk: <path d="M-50 70 C-10 95 30 85 60 55" />,
    sad: <path d="M-35 90 C-15 72 15 72 35 90" />,
    shocked: <ellipse cx={0} cy={85} rx={30} ry={40} fill={INK} />,
  };
  const eyeR = e === "shocked" || e === "scared" ? 14 : 10;
  return (
    <g stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none">
      <path d={brows[e][0]} />
      <path d={brows[e][1]} />
      <circle cx={-60 + lx} cy={-10} r={eyeR} fill={INK} stroke="none" />
      <circle cx={60 + lx} cy={-10} r={eyeR} fill={INK} stroke="none" />
      {mouth[e]}
    </g>
  );
};

const HatShape: React.FC<{ hat: Hat }> = ({ hat }) => {
  switch (hat) {
    case "helmet":
      return (
        <g stroke={INK} strokeWidth={9} strokeLinejoin="round">
          <path d="M-175 -85 C-175 -235 175 -235 175 -85 L205 -55 L-205 -55 Z" fill="#4c5544" />
          <path d="M-150 -105 C-100 -195 0 -210 60 -195" stroke="#6d775f" strokeWidth={12} fill="none" />
        </g>
      );
    case "cap":
      return (
        <g stroke={INK} strokeWidth={9} strokeLinejoin="round">
          <path d="M-150 -95 C-170 -190 170 -190 150 -95 Z" fill="#5a5f48" />
          <path d="M-150 -95 L150 -95 L150 -65 L-150 -65 Z" fill="#2f2f2f" />
          <path d="M-120 -65 C-60 -20 60 -20 130 -65 Z" fill={INK} />
        </g>
      );
    case "flatcap":
      return (
        <g stroke={INK} strokeWidth={9} strokeLinejoin="round">
          <path d="M-165 -70 C-170 -200 170 -200 165 -85 C120 -105 -110 -100 -165 -70 Z" fill="#6b5b49" />
          <path d="M-60 -95 C0 -60 120 -70 190 -95 C170 -110 0 -115 -60 -95 Z" fill="#584a3b" />
        </g>
      );
    case "headscarf":
      return (
        <g stroke={INK} strokeWidth={9} strokeLinejoin="round">
          <path d="M-185 40 C-215 -255 215 -255 185 40 C150 -55 -150 -55 -185 40 Z" fill="#8a3b34" />
          <path d="M-120 -60 C-60 -90 60 -90 120 -60" stroke="#6e2c27" strokeWidth={8} fill="none" />
        </g>
      );
    default:
      return null;
  }
};

export const BallHead: React.FC<{
  x: number;
  y: number;
  s?: number;
  e?: Expression;
  hat?: Hat;
  body?: string;
  look?: number;
  rifle?: boolean;
  scarf?: boolean;
  flip?: boolean;
  bodyOnly?: boolean;
}> = ({ x, y, s = 1, e = "neutral", hat = "none", body = "#3f5a4c", look = 0, rifle = false, scarf = true, flip = false }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} strokeLinejoin="round" strokeLinecap="round">
    {/* legs */}
    <path d="M-45 420 L-60 640" stroke={INK} strokeWidth={30} />
    <path d="M45 420 L60 640" stroke={INK} strokeWidth={30} />
    {/* arms */}
    <path d="M-95 230 C-150 300 -150 360 -130 430" stroke={INK} strokeWidth={28} fill="none" />
    <path d="M95 230 C150 300 150 360 130 430" stroke={INK} strokeWidth={28} fill="none" />
    {/* torso */}
    <path d="M-110 200 C-120 300 -110 400 -90 440 L90 440 C110 400 120 300 110 200 Z" fill={body} stroke={INK} strokeWidth={10} />
    {rifle && (
      <g stroke={INK} strokeWidth={8}>
        <path d="M120 450 L190 40" stroke="#7a4a22" strokeWidth={26} />
        <path d="M190 40 L205 -40" stroke="#555" strokeWidth={12} />
      </g>
    )}
    {scarf && <path d="M-95 195 C-40 230 40 230 95 195 L95 225 C40 255 -40 255 -95 225 Z" fill="#c0392b" stroke={INK} strokeWidth={8} />}
    {/* head */}
    <circle cx={0} cy={0} r={180} fill="#fff" stroke={INK} strokeWidth={12} />
    <Face e={e} look={flip ? -look : look} />
    <HatShape hat={hat} />
  </g>
);
