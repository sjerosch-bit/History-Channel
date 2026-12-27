import React from "react";
import { AbsoluteFill, random } from "remotion";
import { FONT } from "../ww1/theme";

/**
 * Cartoon-style thumbnail for "You're 11 When WW2 Begins":
 * a worried eleven-year-old in front of his burning home town at night,
 * with a short headline in bold yellow letters and a thick black outline.
 * Laid out at 1920×1080; render at scale 2/3 for 1280×720.
 */

const INK = "#1d140e";
const SKIN = "#f2c9a0";
const SKIN_SHADE = "#d9a57a";
const YELLOW = "#ffd21f";

/** Row of old-town houses with steep gables; windows glow from the fire. */
const Houses: React.FC<{ y: number; scale: number; fill: string; seed: string; glow: boolean }> = ({ y, scale, fill, seed, glow }) => {
  const houses: React.ReactNode[] = [];
  let x = 640;
  let i = 0;
  while (x < 1980) {
    const w = (120 + random(`${seed}w${i}`) * 90) * scale;
    const h = (180 + random(`${seed}h${i}`) * 160) * scale;
    const roof = (90 + random(`${seed}r${i}`) * 70) * scale;
    houses.push(
      <g key={i}>
        <path d={`M${x} ${y} L${x} ${y - h} L${x + w / 2} ${y - h - roof} L${x + w} ${y - h} L${x + w} ${y} Z`} fill={fill} stroke={INK} strokeWidth={5} />
        {glow &&
          [0, 1].map((r) =>
            [0, 1].map((c) => (
              <rect
                key={`${r}${c}`}
                x={x + w * (0.2 + c * 0.38)}
                y={y - h + h * (0.18 + r * 0.36)}
                width={w * 0.22}
                height={h * 0.2}
                fill={random(`${seed}g${i}${r}${c}`) > 0.35 ? "#ffb02e" : "#3a1a10"}
                stroke={INK}
                strokeWidth={4}
              />
            )),
          )}
      </g>,
    );
    x += w - 4;
    i++;
  }
  return <g>{houses}</g>;
};

/** Cartoon flame: outer orange tongue with a yellow core. */
const Fire: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 C-60 -40 -70 -120 -20 -190 C-15 -140 10 -130 15 -160 C40 -110 80 -90 60 -20 C55 -5 30 5 0 0 Z" fill="#ff7a1a" stroke={INK} strokeWidth={6} />
    <path d="M5 -10 C-25 -30 -30 -80 0 -115 C5 -85 20 -80 25 -95 C40 -65 45 -30 30 -12 C22 -6 14 -5 5 -10 Z" fill={YELLOW} />
  </g>
);

/** Bomber silhouette, seen from below. */
const Bomber: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#14101a" stroke="#14101a" strokeWidth={4} strokeLinejoin="round">
    <path d="M-110 0 L110 0 L110 10 L-110 10 Z" />
    <path d="M-12 -45 L12 -45 L14 60 L-14 60 Z" />
    <path d="M-40 50 L40 50 L40 58 L-40 58 Z" />
    {[-75, -35, 35, 75].map((ex) => (
      <rect key={ex} x={ex - 6} y={-14} width={12} height={22} rx={4} />
    ))}
  </g>
);

const Boy: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    {/* coat and scarf */}
    <path d="M150 1080 C160 900 230 800 380 770 L660 770 C810 800 880 900 890 1080 Z" fill="#4f5a46" stroke={INK} strokeWidth={10} />
    <path d="M520 780 L520 1080" stroke={INK} strokeWidth={7} />
    {[860, 950, 1040].map((by) => (
      <circle key={by} cx={545} cy={by} r={11} fill="#2d2a22" stroke={INK} strokeWidth={4} />
    ))}
    <path d="M330 790 C420 740 620 740 710 790 C700 830 640 840 520 840 C400 840 340 830 330 790 Z" fill="#a8322b" stroke={INK} strokeWidth={9} />
    <path d="M610 820 L650 950 L590 960 L570 835 Z" fill="#a8322b" stroke={INK} strokeWidth={8} />
    {/* rim light on the coat from the fire */}
    <path d="M760 820 C830 870 870 950 880 1070" stroke="#ff9a3d" strokeWidth={14} fill="none" opacity={0.8} />
    {/* neck */}
    <path d="M450 690 L450 770 L590 770 L590 690 Z" fill={SKIN_SHADE} stroke={INK} strokeWidth={8} />
    {/* ears */}
    <ellipse cx={262} cy={505} rx={42} ry={58} fill={SKIN} stroke={INK} strokeWidth={9} />
    <ellipse cx={778} cy={505} rx={42} ry={58} fill={SKIN} stroke={INK} strokeWidth={9} />
    {/* head */}
    <ellipse cx={520} cy={480} rx={265} ry={255} fill={SKIN} stroke={INK} strokeWidth={10} />
    {/* warm fire light on the right cheek */}
    <path d="M700 330 C790 420 790 580 690 680" stroke="#ff8a3d" strokeWidth={22} fill="none" opacity={0.55} />
    {/* flat cap */}
    <path d="M250 400 C250 250 360 180 520 180 C690 180 800 250 800 395 C700 350 360 350 250 400 Z" fill="#6b5a48" stroke={INK} strokeWidth={10} />
    <path d="M300 395 C420 345 640 345 790 395 C820 430 700 440 560 430 C430 420 330 430 300 395 Z" fill="#584a3b" stroke={INK} strokeWidth={9} />
    <path d="M330 300 C420 240 620 240 720 300" stroke={INK} strokeWidth={5} fill="none" opacity={0.6} />
    {/* worried eyebrows */}
    <path d="M330 455 C370 425 420 415 455 430" stroke={INK} strokeWidth={14} fill="none" />
    <path d="M585 430 C620 415 670 425 710 455" stroke={INK} strokeWidth={14} fill="none" />
    {/* big eyes looking up at the planes */}
    <ellipse cx={405} cy={525} rx={68} ry={80} fill="#fff" stroke={INK} strokeWidth={9} />
    <ellipse cx={635} cy={525} rx={68} ry={80} fill="#fff" stroke={INK} strokeWidth={9} />
    <circle cx={428} cy={497} r={27} fill={INK} />
    <circle cx={658} cy={497} r={27} fill={INK} />
    <circle cx={437} cy={487} r={9} fill="#fff" />
    <circle cx={667} cy={487} r={9} fill="#fff" />
    {/* freckles */}
    {[[350, 620], [372, 640], [330, 645], [690, 620], [712, 642], [668, 645]].map(([fx, fy]) => (
      <circle key={`${fx}${fy}`} cx={fx} cy={fy} r={6} fill="#b97b52" />
    ))}
    {/* small open mouth */}
    <path d="M478 660 C495 630 548 630 565 660 C560 690 485 690 478 660 Z" fill="#5a1d17" stroke={INK} strokeWidth={8} />
    {/* sweat drop */}
    <path d="M770 380 C755 410 750 432 770 440 C790 432 785 410 770 380 Z" fill="#bfe6ff" stroke={INK} strokeWidth={5} />
  </g>
);

export const KDThumbCartoon: React.FC = () => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#151027" />
          <stop offset="0.45" stopColor="#4a1a2a" />
          <stop offset="0.8" stopColor="#d2501e" />
          <stop offset="1" stopColor="#ff9a2e" />
        </linearGradient>
        <radialGradient id="glow" cx="0.72" cy="0.95" r="0.6">
          <stop offset="0" stopColor="#ffb347" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#sky)" />
      <rect width={1920} height={1080} fill="url(#glow)" />
      {/* searchlights */}
      <path d="M1000 1080 L1250 0 L1330 0 Z" fill="#fff6d0" opacity={0.12} />
      <path d="M1700 1080 L1480 0 L1560 0 Z" fill="#fff6d0" opacity={0.12} />
      {/* smoke */}
      {[[1150, 560, 170], [1400, 500, 210], [1700, 560, 190], [1880, 470, 160]].map(([cx, cy, r]) => (
        <circle key={cx} cx={cx} cy={cy} r={r} fill="#2a1a1f" opacity={0.75} stroke={INK} strokeWidth={5} />
      ))}
      <Bomber x={1260} y={150} s={1.0} />
      <Bomber x={1560} y={110} s={0.8} />
      <Bomber x={1810} y={210} s={0.65} />
      <Houses y={1080} scale={1.0} fill="#3b2420" seed="back" glow={false} />
      {[760, 980, 1180, 1420, 1640, 1860].map((fx, i) => (
        <Fire key={fx} x={fx} y={760 + (i % 2) * 60} s={1.2 + (i % 3) * 0.25} />
      ))}
      <Houses y={1080} scale={0.75} fill="#5a3427" seed="front" glow />
      {/* embers */}
      {Array.from({ length: 40 }).map((_, i) => (
        <circle key={i} cx={760 + random(`e${i}`) * 1160} cy={300 + random(`f${i}`) * 700} r={3 + random(`g${i}`) * 5} fill={i % 2 ? YELLOW : "#ff7a1a"} />
      ))}
      <Boy />
    </svg>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <g fontFamily={FONT} fontWeight={700} textAnchor="middle" fill={YELLOW} stroke={INK} strokeLinejoin="round" paintOrder="stroke fill">
        <text x={1440} y={430} fontSize={230} strokeWidth={34} transform="rotate(-4 1440 430)">YOU'RE</text>
        <text x={1440} y={830} fontSize={440} strokeWidth={44} transform="rotate(-4 1440 830)">11</text>
      </g>
    </svg>
  </AbsoluteFill>
);
