import React from "react";
import { Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import type { GeoProjection } from "d3-geo";
import { C, FONT, RED_GLOW } from "./theme";
import { Appear, Caption, DrawPath, SceneFrame, Stage, beat, clamp } from "./kit";
import * as I from "./icons";
import { PLACES, WESTERN_FRONT, WorldMap } from "./map";
import timings from "./timings.json";

type BeatName = keyof typeof timings.beats;

/** Current time in seconds within the scene. */
export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

export const ease = (t: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(t, [a, b], [from, to], { ...clamp, easing: Easing.bezier(0.45, 0, 0.2, 1) });

export const lin = (t: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(t, [a, b], [from, to], clamp);

export const xy = (proj: GeoProjection, p: readonly [number, number] | readonly number[]) =>
  proj([p[0], p[1]]) ?? [0, 0];

export const line = (proj: GeoProjection, a: readonly number[], b: readonly number[]) => {
  const [x1, y1] = xy(proj, a);
  const [x2, y2] = xy(proj, b);
  return `M${x1} ${y1} L${x2} ${y2}`;
};

export const arc = (proj: GeoProjection, a: readonly number[], b: readonly number[], bend = 0.25) => {
  const [x1, y1] = xy(proj, a);
  const [x2, y2] = xy(proj, b);
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const my = (y1 + y2) / 2 + (x2 - x1) * bend;
  return `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
};

/** A small red pulsing marker. */
export const Pin: React.FC<{ x: number; y: number; t: number; r?: number }> = ({ x, y, t, r = 12 }) => (
  <g style={{ filter: RED_GLOW }}>
    <circle cx={x} cy={y} r={r} fill={C.red} stroke="none" />
    <circle cx={x} cy={y} r={r + ((t * 40) % 40)} stroke={C.red} strokeWidth={3} opacity={1 - ((t * 40) % 40) / 40} />
  </g>
);

/** A red burst that flashes at time `at`. */
export const Flash: React.FC<{ x: number; y: number; at: number; t: number; s?: number }> = ({ x, y, at, t, s = 1.4 }) => {
  const o = interpolate(t, [at - 0.01, at, at + 0.5], [0, 1, 0], clamp);
  return o > 0 ? (
    <g opacity={o} style={{ filter: RED_GLOW }}>
      <I.Burst x={x - 50 * s} y={y - 50 * s} s={s} color={C.red} fill={C.red} />
    </g>
  ) : null;
};

/** Ground with two trenches, used by scenes 15–17. */
const TrenchScene: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <Stage>
    <path d="M0 700 L260 700 L290 820 L470 820 L500 700 L1420 700 L1450 820 L1630 820 L1660 700 L1920 700" />
    {children}
  </Stage>
);

/** Snow falling across the frame. */
export const Snow: React.FC<{ t: number; count?: number; opacity?: number }> = ({ t, count = 46, opacity = 0.8 }) => (
  <g opacity={opacity} stroke="none" fill={C.white}>
    {Array.from({ length: count }).map((_, i) => {
      const x0 = random(`sx${i}`) * 1920;
      const speed = 40 + random(`sv${i}`) * 50;
      const y = ((random(`sy${i}`) * 1080 + t * speed) % 1100) - 10;
      const x = x0 + Math.sin(t * 0.8 + i) * 14;
      return <circle key={i} cx={x} cy={y} r={2 + random(`sr${i}`) * 3} />;
    })}
  </g>
);

// ───────────────────────────── HOOK ─────────────────────────────

export const S01WrongTurn: React.FC = () => {
  const t = useT();
  const cx = ease(t, 0, 1.1, 260, 1020);
  const cy = 700 - ease(t, 1.1, 1.9, 0, 300);
  const rot = -90 * ease(t, 1.0, 1.4);
  return (
    <SceneFrame>
      <Stage>
        <path d="M120 620 L1800 620 M120 780 L940 780 M1100 780 L1800 780 M940 780 L940 1000 M1100 780 L1100 1000" />
        <path d="M940 620 L940 180 M1100 620 L1100 180" opacity={0.6} />
        <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
          <I.Car x={-70} y={-70} s={1.4} />
        </g>
        <g opacity={lin(t, 1.3, 1.5)} style={{ filter: RED_GLOW }}>
          <I.Cross x={960} y={640} s={1.2 + 0.1 * Math.sin(t * 12)} color={C.red} />
        </g>
      </Stage>
    </SceneFrame>
  );
};

export const S02Gifts: React.FC = () => {
  const t = useT();
  const walk = ease(t, 0.2, 2.0);
  const gift = ease(t, 2.0, 2.8);
  return (
    <SceneFrame>
      <Stage>
        <Snow t={t} />
        <path d="M0 760 L300 760 L330 860 L500 860 L530 760 L1390 760 L1420 860 L1590 860 L1620 760 L1920 760" />
        <I.Person x={370 + walk * 440} y={660} s={1.6} />
        <I.Person x={1390 - walk * 440} y={660} s={1.6} />
        <I.Gift x={880 + (1 - gift) * -40} y={640} s={0.9} opacity={lin(t, 1.8, 2.1)} color={C.red} />
      </Stage>
    </SceneFrame>
  );
};

export const S03Clock: React.FC = () => {
  const t = useT();
  const minute = Math.round(lin(t, 0, 1.6, 52, 59));
  return (
    <SceneFrame>
      <Stage>
        <I.Clock x={760} y={240} s={4} hour={10} minute={minute} />
        <g opacity={lin(t, 1.6, 1.9)}>
          <Pin x={1200} y={300} t={t} r={10} />
        </g>
      </Stage>
      <Caption text="*10:59*" at={1.6} size={110} bottom={70} />
    </SceneFrame>
  );
};

export const S04Title: React.FC = () => {
  const t = useT();
  const shots = beat(4, "two_shots");
  const car = beat(4, "carriage");
  return (
    <SceneFrame>
      <Caption text="World War One" size={190} top={260} />
      <Caption text="*Explained*" at={0.5} size={110} top={470} />
      <Caption text="1914 – 1918" at={1.0} size={52} top={610} weight={500} />
      <Stage>
        <Flash x={700} y={760} at={shots + 0.15} t={t} s={0.9} />
        <Flash x={1220} y={760} at={shots + 0.45} t={t} s={0.9} />
        <g transform={`translate(${ease(t, car, car + 1.2, 700, 0)} 0)`} opacity={lin(t, car, car + 0.4)}>
          <I.Carriage x={860} y={720} s={2} />
        </g>
      </Stage>
    </SceneFrame>
  );
};

// ───────────────────────────── 1914 ─────────────────────────────

export const S05Sarajevo: React.FC = () => {
  const t = useT();
  const mapOut = lin(t, 5.2, 6.0, 1, 0);
  const zoom = ease(t, 0.3, 4.5, 1, 2.6);
  return (
    <SceneFrame>
      <Stage style={{ opacity: mapOut }}>
        <g transform={`translate(960 540) scale(${zoom}) translate(-960 -540)`}>
          <WorldMap view="europe" fills={{ "Austria-Hungary": "rgba(242,242,242,0.10)" }}>
            {(proj) => {
              const [x, y] = xy(proj, PLACES.sarajevo);
              return <Pin x={x} y={y} t={t} r={10 / zoom} />;
            }}
          </WorldMap>
        </g>
      </Stage>
      <Stage style={{ opacity: lin(t, 5.6, 6.4) }}>
        <g transform={`translate(${ease(t, 5.6, 11, -120, 120)} 0)`}>
          <path d="M520 820 L1400 820" opacity={0.5} />
          <I.Car x={660} y={430} s={6} />
          <I.Hat x={880} y={553} s={1} />
          <I.Head x={880} y={600} s={1} />
          <I.Head x={990} y={600} s={1} />
        </g>
      </Stage>
      <Caption text="Sarajevo" at={0.6} out={5.2} size={120} top={90} />
      <Caption text="*28 June 1914*" at={1.6} out={5.2} size={64} top={230} />
      <Caption text="Archduke Franz Ferdinand & Sophie" at={6.2} size={56} bottom={120} weight={500} />
    </SceneFrame>
  );
};

export const S06Bomb: React.FC = () => {
  const t = useT();
  const bombAt = beat(6, "bomb");
  const hit = beat(6, "car_behind");
  const drive = lin(t, 0, 9, 0, 520);
  const bp = lin(t, bombAt, hit);
  const bx = 1500 - bp * 620 + drive * 0.2;
  const by = 300 - Math.sin(bp * Math.PI) * 180 + bp * 320;
  return (
    <SceneFrame>
      <Stage>
        <path d="M0 760 L1920 760" opacity={0.5} />
        <I.Car x={760 + drive} y={600} s={1.8} />
        <I.Car x={340 + drive} y={600} s={1.8} />
        {t > bombAt && t < hit ? <I.Bomb x={bx} y={by} s={0.7} /> : null}
        <Flash x={420 + 0.2 * 520 + lin(t, 0, hit, 0, 520) * 0.6} y={640} at={hit} t={t} s={1.6} />
      </Stage>
    </SceneFrame>
  );
};

export const S07WrongTurnMap: React.FC = () => {
  const t = useT();
  const turn = beat(7, "wrong_turn");
  const rev = beat(7, "reverse");
  // route: along main street (y=560) to x=1100, wrong turn up the side street
  const xMain = ease(t, 0.5, turn, 200, 1080);
  const yUp = ease(t, turn, turn + 1.4, 0, 180);
  const back = ease(t, rev, rev + 1.0, 0, 30);
  const carX = xMain;
  const carY = 560 - yUp + back;
  return (
    <SceneFrame>
      <Stage>
        <g opacity={0.55}>
          <path d="M100 520 L1820 520 M100 600 L1820 600" />
          <path d="M1040 520 L1040 140 M1120 520 L1120 140" />
          <path d="M560 600 L560 960 M640 600 L640 960 M1440 600 L1440 960 M1520 600 L1520 960" />
          <path d="M100 960 L1820 960" />
        </g>
        <path d="M200 560 L1760 560" stroke={C.white} strokeDasharray="6 22" opacity={0.9} />
        <rect x={carX - 26} y={carY - 16} width={52} height={32} rx={6} fill={C.white} stroke="none" />
        <g opacity={lin(t, rev, rev + 0.3)}>
          <path d={`M${carX - 10} ${carY + 40} L${carX} ${carY + 60} L${carX + 10} ${carY + 40}`} />
          <path d={`M${carX - 10} ${carY + 62} L${carX} ${carY + 82} L${carX + 10} ${carY + 62}`} />
        </g>
      </Stage>
      <Caption text="*Wrong* turn" at={turn} size={120} top={120} align="left" left={160} />
    </SceneFrame>
  );
};

export const S08Princip: React.FC = () => {
  const t = useT();
  const sw = beat(8, "sandwich");
  const no = beat(8, "no_evidence");
  return (
    <SceneFrame>
      <Stage>
        <path d="M300 880 L1000 880 L1000 300" opacity={0.6} />
        <I.Person x={760} y={420} s={4.4} p={ease(t, 0.1, 1.4)} />
        <g opacity={lin(t, sw, sw + 0.4) * lin(t, no + 3.5, no + 4.2, 1, 0)}>
          <I.Sandwich x={1220} y={420} s={2.6} />
          <g opacity={lin(t, no, no + 0.2)} style={{ filter: RED_GLOW }}>
            <path d="M1200 420 L1500 700" stroke={C.red} strokeWidth={10} />
          </g>
        </g>
      </Stage>
      <Caption text="Gavrilo Princip, *19*" at={0.8} size={84} top={90} />
      <Appear at={no + 0.2} out={no + 3.5} style={{ left: 1320, top: 300, rotate: "-12deg" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 88, color: C.red, border: `6px solid ${C.red}`, padding: "0 24px", filter: RED_GLOW }}>
          MYTH
        </div>
      </Appear>
    </SceneFrame>
  );
};

export const S09Shots: React.FC = () => {
  const t = useT();
  const f1 = beat(9, "fired");
  const f2 = beat(9, "twice");
  const dead = beat(9, "both_dead");
  const gone = lin(t, dead + 0.5, dead + 2.5, 1, 0);
  return (
    <SceneFrame>
      <Stage>
        <I.Car x={660} y={430} s={6} />
        <g opacity={gone}>
          <I.Hat x={880} y={553} s={1} />
          <I.Head x={880} y={600} s={1} />
          <I.Head x={990} y={600} s={1} />
        </g>
        <Flash x={560} y={360} at={f1} t={t} s={1.8} />
        <Flash x={1380} y={360} at={f2} t={t} s={1.8} />
      </Stage>
    </SceneFrame>
  );
};

export const S10Alliances: React.FC = () => {
  const t = useT();
  const b = (n: BeatName) => beat(10, n);
  const allRed = lin(t, b("within_week"), b("within_week") + 1);
  const lines: { a: readonly number[]; z: readonly number[]; at: number }[] = [
    { a: PLACES.vienna, z: PLACES.belgrade, at: 0.3 },
    { a: PLACES.petersburg, z: PLACES.belgrade, at: b("r_serbia") },
    { a: PLACES.berlin, z: PLACES.vienna, at: b("g_austria") },
    { a: PLACES.paris, z: PLACES.petersburg, at: b("f_russia") },
  ];
  const lit = (at: number) => (t > at ? C.white : undefined);
  const strokes: Record<string, string> = {};
  const add = (g: string, at: number) => {
    const s = lit(at);
    if (s) strokes[g] = allRed > 0.5 ? C.red : s;
  };
  add("Austria-Hungary", 0.3);
  add("Serbia", 0.3);
  add("Russia", b("r_serbia"));
  add("Germany", b("g_austria"));
  add("France", b("f_russia"));
  const labels: [string, readonly number[], number][] = [
    ["AUSTRIA-HUNGARY", [17.5, 47.4], 0.3],
    ["SERBIA", [21.0, 43.4], 0.3],
    ["RUSSIA", [33, 55.5], b("r_serbia")],
    ["GERMANY", [10.2, 51.2], b("g_austria")],
    ["FRANCE", [2.4, 46.8], b("f_russia")],
  ];
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="europe" strokes={strokes}>
          {(proj) => (
            <g>
              {lines.map((l, i) => (
                <DrawPath
                  key={i}
                  d={arc(proj, l.a, l.z, 0.18)}
                  p={ease(t, l.at, l.at + 1.2)}
                  stroke={allRed > 0.5 || i === 0 ? C.red : C.white}
                  strokeWidth={6}
                />
              ))}
              {labels.map(([name, pos, at]) => {
                const [x, y] = xy(proj, pos);
                return (
                  <text
                    key={name}
                    x={x}
                    y={y}
                    textAnchor="middle"
                    fontFamily={FONT}
                    fontWeight={700}
                    fontSize={34}
                    fill={C.white}
                    stroke="none"
                    opacity={lin(t, at + 0.4, at + 0.9)}
                  >
                    {name}
                  </text>
                );
              })}
            </g>
          )}
        </WorldMap>
      </Stage>
      <Caption text="*28 July 1914*" at={0.3} out={b("r_serbia") - 0.5} size={84} top={60} />
    </SceneFrame>
  );
};

export const S11Belgium: React.FC = () => {
  const t = useT();
  const bel = beat(11, "belgium");
  const prom = beat(11, "promised");
  const war = beat(11, "britain_war");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap
          view="west"
          fills={{ Belgium: t > bel ? "rgba(242,242,242,0.18)" : "rgba(0,0,0,0)", ...(t > war ? { Britain: C.red } : {}) }}
          strokes={{ Germany: C.white, France: C.white }}
        >
          {(proj) => {
            const [bx, by] = xy(proj, PLACES.brussels);
            const [lx, ly] = xy(proj, PLACES.london);
            return (
              <g>
                <DrawPath
                  d={`M${xy(proj, [9.5, 51.2]).join(" ")} Q${bx + 40} ${by - 20} ${xy(proj, [2.9, 49.1]).join(" ")}`}
                  p={ease(t, 0.4, 3.2)}
                  stroke={C.white}
                  strokeWidth={14}
                />
                <g opacity={lin(t, bel, bel + 0.5)}>
                  <I.Shield x={bx - 45} y={by - 50} s={0.9} />
                </g>
                <g opacity={lin(t, prom, prom + 0.5)}>
                  <I.Paper x={lx - 160} y={ly - 160} s={1.2} />
                  <text x={lx - 100} y={ly - 175} fontFamily={FONT} fontWeight={700} fontSize={40} fill={C.white} stroke="none">
                    1839
                  </text>
                </g>
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="Belgium: *neutral*" at={bel} out={war - 0.4} size={80} bottom={120} />
      <Caption text="*4 August 1914*" at={war} size={80} bottom={120} />
    </SceneFrame>
  );
};

export const S12Cousins: React.FC = () => {
  const t = useT();
  const vic = beat(12, "victoria");
  const fam = beat(12, "family");
  const crack = lin(t, fam, fam + 1.2);
  const heads: [number, string][] = [[420, "George V"], [880, "Wilhelm II"], [1340, "Nicholas II"]];
  return (
    <SceneFrame>
      <Stage>
        {heads.map(([x], i) => (
          <g key={i} opacity={lin(t, 0.3 + i * 0.4, 0.8 + i * 0.4)}>
            <I.Crown x={x + 20} y={500} s={1.2} />
            <I.Head x={x} y={600} s={1.6} />
          </g>
        ))}
        <g opacity={1 - crack} transform={`translate(0 ${crack * 80})`}>
          {heads.map(([x], i) => (
            <DrawPath key={i} d={`M${x + 80} 500 Q${x + 80} 330 960 270`} p={ease(t, vic - 0.8, vic + 0.6)} strokeWidth={3} />
          ))}
        </g>
        <g opacity={lin(t, vic, vic + 0.5) * (1 - crack * 0.6)}>
          <I.Crown x={900} y={140} s={1.2} />
        </g>
      </Stage>
      {heads.map(([x, name], i) => (
        <Appear key={name} at={0.6 + i * 0.4} style={{ left: x - 60, top: 780, width: 280, textAlign: "center" }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 44, color: C.white, textTransform: "uppercase" }}>{name}</div>
        </Appear>
      ))}
      <Appear at={vic} style={{ left: 0, right: 0, top: 70, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 40, color: C.white, opacity: 0.8 }}>QUEEN VICTORIA</div>
      </Appear>
      <Caption text="*Cousins*" at={1.6} size={96} bottom={60} />
    </SceneFrame>
  );
};

// ───────────────────────── 1914–1915 TRENCHES ─────────────────────────

export const S13Marne: React.FC = () => {
  const t = useT();
  const no = beat(13, "it_was_not");
  const marne = beat(13, "marne");
  const months = ["AUG", "SEP", "OCT", "NOV", "DEC"];
  const mi = Math.min(4, Math.floor(lin(t, 0.3, no, 0, 4.99)));
  const calOut = lin(t, marne - 0.6, marne, 1, 0);
  return (
    <SceneFrame>
      <Stage style={{ opacity: calOut }}>
        <I.Calendar x={760} y={240} s={4} />
        <text x={960} y={620} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={150} fill={C.white} stroke="none">
          {months[mi]}
        </text>
        <g opacity={lin(t, no, no + 0.3)} style={{ filter: RED_GLOW }}>
          <I.Cross x={760} y={240} s={4} color={C.red} />
        </g>
      </Stage>
      <Stage style={{ opacity: lin(t, marne - 0.4, marne + 0.2) }}>
        <WorldMap view="west">
          {(proj) => (
            <g>
              <DrawPath d={line(proj, [6.0, 50.6], [3.4, 49.35])} p={ease(t, marne, marne + 1.6)} stroke={C.red} strokeWidth={16} />
              <path d={`M${xy(proj, [2.4, 48.95]).join(" ")} Q${xy(proj, [3.1, 49.1]).join(" ")} ${xy(proj, [4.3, 48.9]).join(" ")}`} strokeWidth={6} />
              <Pin x={xy(proj, PLACES.paris)[0]} y={xy(proj, PLACES.paris)[1]} t={t} r={8} />
            </g>
          )}
        </WorldMap>
      </Stage>
      <Caption text={'"Over by *Christmas*"'} at={0.3} out={marne - 0.6} size={84} top={80} />
      <Caption text="The Marne, *Sept 1914*" at={marne + 0.3} size={80} bottom={120} />
    </SceneFrame>
  );
};

export const S14Front: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="west">
          {(proj) => {
            const pts = WESTERN_FRONT.map((p) => xy(proj, p));
            // zigzag: offset every other point slightly to read as a trench line
            const d = pts
              .flatMap(([x, y], i) => {
                if (i === 0) return [`M${x} ${y}`];
                const [px, py] = pts[i - 1];
                const mx = (x + px) / 2 + (i % 2 ? 10 : -10);
                const my = (y + py) / 2;
                return [`L${mx} ${my}`, `L${x} ${y}`];
              })
              .join(" ");
            return <DrawPath d={d} p={ease(t, 0.6, 6.5)} stroke={C.red} strokeWidth={9} />;
          }}
        </WorldMap>
      </Stage>
      <Caption text="*400+* miles" at={5.0} size={110} top={70} align="left" left={130} />
    </SceneFrame>
  );
};

export const S15Trenches: React.FC = () => {
  const t = useT();
  const mg = beat(15, "machine_gun");
  return (
    <SceneFrame>
      <TrenchScene>
        <g transform={`translate(${lin(t, 0, 4, 0, 120)} 0)`}>
          <I.Rat x={280} y={760} s={0.8} />
        </g>
        <I.Wire x={760} y={600} s={1.1} />
        <I.Wire x={940} y={600} s={1.1} />
        <I.Wire x={1120} y={600} s={1.1} />
        <I.MachineGun x={1440} y={610} s={1.2} rotate={180} />
        <g style={{ filter: RED_GLOW }} opacity={lin(t, mg, mg + 0.2)}>
          {Array.from({ length: 9 }).map((_, i) => {
            const x = 1420 - (((t - mg) * 900 + i * 130) % 1100);
            return <path key={i} d={`M${x} 652 L${x - 40} 652`} stroke={C.red} strokeWidth={6} />;
          })}
        </g>
      </TrenchScene>
      <Caption text="No man's *land*" at={1.5} size={96} top={140} />
    </SceneFrame>
  );
};

export const S16Christmas: React.FC = () => {
  const t = useT();
  const b = (n: BeatName) => beat(16, n);
  const out = ease(t, b("climbed"), b("climbed") + 3.5);
  const back = ease(t, b("never_again"), b("never_again") + 2.5);
  const walk = out * (1 - back);
  const lx = 330 + walk * 470;
  const rx = 1490 - walk * 470;
  const ly = 720 - lin(t, b("climbed"), b("climbed") + 1, 0, 150) * (1 - back) + back * 0;
  const ball = lin(t, b("football"), b("football") + 3.5);
  return (
    <SceneFrame>
      <TrenchScene>
        <Snow t={t} />
        <I.Person x={lx} y={ly - 100} s={1.6} />
        <I.Person x={rx} y={ly - 100} s={1.6} />
        <g opacity={lin(t, b("climbed") + 3.5, b("climbed") + 4) * (1 - back)}>
          <I.Gift x={910} y={520} s={0.9} color={C.red} />
        </g>
        {ball > 0 && ball < 1 ? (
          <g transform={`rotate(${ball * 720} ${560 + ball * 800} 670)`}>
            <I.Football x={530 + ball * 800} y={640} s={0.6} />
          </g>
        ) : null}
      </TrenchScene>
      <Caption text="*Christmas* 1914" at={0.4} out={b("no_general") - 0.4} size={96} top={120} />
      <Caption text="No one *ordered* it" at={b("no_general")} size={96} top={120} />
    </SceneFrame>
  );
};

export const S17Gas: React.FC = () => {
  const t = useT();
  const g = beat(17, "gas");
  const cloud = beat(17, "cloud");
  const drift = lin(t, g, g + 16, 0, 1);
  return (
    <SceneFrame>
      <TrenchScene>
        <I.Canister x={330} y={660} s={1.2} />
        <path d="M760 430 L1160 430 M1110 400 L1160 430 L1110 460" opacity={lin(t, cloud, cloud + 0.5)} />
        <g opacity={lin(t, g, g + 1.2) * 0.75} style={{ filter: "blur(18px)" }} stroke="none" fill={C.gas}>
          {Array.from({ length: 14 }).map((_, i) => (
            <circle
              key={i}
              cx={400 + drift * 1150 + (random(`gx${i}`) - 0.5) * 380 * (0.3 + drift)}
              cy={620 + (random(`gy${i}`) - 0.5) * 150}
              r={50 + random(`gr${i}`) * 70 + drift * 60}
            />
          ))}
        </g>
        <g opacity={lin(t, 20, 21.5)}>
          <I.GasMask x={1460} y={520} s={1.5} />
        </g>
      </TrenchScene>
      <Caption text="Ypres, *April 1915*" at={0.6} out={g - 0.3} size={84} top={110} />
      <Caption text="Chlorine *gas*" at={g} size={96} top={110} />
    </SceneFrame>
  );
};

export const S18Lusitania: React.FC = () => {
  const t = useT();
  const sank = beat(18, "sank");
  const d = beat(18, "dead_1200");
  const am = beat(18, "americans");
  const sub = lin(t, 0, sank, 100, 520);
  const torp = lin(t, sank, sank + 1.3);
  const hit = sank + 1.3;
  const sink = ease(t, hit + 0.3, hit + 6);
  return (
    <SceneFrame>
      <Stage>
        <path d="M0 560 Q120 540 240 560 T480 560 T720 560 T960 560 T1200 560 T1440 560 T1680 560 T1920 560" />
        <g transform={`translate(0 ${sink * 260}) rotate(${sink * 18} 1400 520)`} opacity={1 - sink * 0.85}>
          <I.Liner x={1180} y={340} s={3.6} />
        </g>
        <I.Submarine x={sub} y={700} s={2.2} opacity={0.8} />
        {torp > 0 && torp < 1 ? <I.Torpedo x={sub + 200 + torp * (1200 - sub - 160)} y={700 - torp * 120} s={0.9} /> : null}
        <Flash x={1300} y={570} at={hit} t={t} s={2} />
      </Stage>
      <Caption text="Lusitania, *7 May 1915*" at={0.8} out={d - 0.4} size={84} top={90} />
      <Caption text="*1,198* dead" at={d} size={96} top={90} />
      <Caption text="*128* Americans" at={am} size={64} top={210} />
    </SceneFrame>
  );
};

// ───────────────────────────── 1916 ─────────────────────────────

export const S19Verdun: React.FC = () => {
  const t = useT();
  const sway = Math.sin(t * 1.6) * 60;
  const month = Math.min(10, Math.floor(lin(t, 1, 9.5, 1, 10.99)));
  return (
    <SceneFrame>
      <Stage>
        <path d="M300 640 L1300 640" opacity={0.4} />
        <path d={`M${780 + sway} 560 L${780 + sway} 720`} stroke={C.red} strokeWidth={8} />
        <path d={`M380 640 L${740 + sway} 640 M${700 + sway} 600 L${745 + sway} 640 L${700 + sway} 680`} strokeWidth={8} />
        <path d={`M1220 640 L${820 + sway} 640 M${860 + sway} 600 L${815 + sway} 640 L${860 + sway} 680`} strokeWidth={8} />
        <I.Calendar x={1420} y={470} s={2.2} />
        <text x={1530} y={680} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={100} fill={C.red} stroke="none">
          {month}
        </text>
      </Stage>
      <Caption text="Verdun" at={0.3} size={120} top={120} />
      <Caption text="*10* months" at={6} size={72} top={270} />
    </SceneFrame>
  );
};

export const S20Somme: React.FC = () => {
  const t = useT();
  const ev = beat(20, "evening");
  const dead = beat(20, "dead_20k");
  const count = Math.round(lin(t, ev, ev + 3, 0, 57470));
  const n = 18;
  return (
    <SceneFrame>
      <Stage>
        <path d="M120 820 L1800 820" />
        {Array.from({ length: n }).map((_, i) => {
          const fall = lin(t, ev + random(`f${i}`) * 4, ev + random(`f${i}`) * 4 + 0.6);
          const fallen = random(`k${i}`) < 0.75;
          const step = lin(t, 0.3 + i * 0.08, 1.2 + i * 0.08, 0, 1);
          const x = 160 + i * 92;
          return (
            <g key={i} transform={fallen ? `rotate(${fall * 80} ${x + 30} 815)` : undefined} opacity={step}>
              <I.Person x={x} y={710 - step * 0} s={1.05} color={fallen && fall > 0.2 ? C.red : C.white} />
            </g>
          );
        })}
      </Stage>
      <Caption text="The Somme, *1 July 1916*" at={0.4} size={84} top={90} />
      <Appear at={ev} style={{ left: 0, right: 0, top: 250, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 110, color: C.white }}>
          {count.toLocaleString("en-GB")} <span style={{ fontSize: 56 }}>CASUALTIES</span>
        </div>
      </Appear>
      <Caption text="*19,240* dead" at={dead} size={80} top={400} />
    </SceneFrame>
  );
};

export const S21Tanks: React.FC = () => {
  const t = useT();
  const still = beat(21, "barely_moved");
  return (
    <SceneFrame>
      <Stage>
        <path d="M0 760 L700 760 L730 860 L900 860 L930 760 L1920 760" />
        <g transform={`translate(${ease(t, 0.4, 5.5, -400, 640)} ${t > 3 && t < 4.2 ? 20 : 0})`}>
          <I.Tank x={100} y={560} s={2.4} />
        </g>
      </Stage>
      <Caption text="First tanks, *Sept 1916*" at={0.6} size={84} top={110} />
      <Caption text="The front line barely *moved*" at={still} size={56} top={240} weight={500} />
    </SceneFrame>
  );
};

// ───────────────────────────── 1917 ─────────────────────────────

export const S22Exhausted: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, 0, 1.5, 1, 0.55) }}>
        <WorldMap view="europe" baseOpacity={0.7}>
          {(proj) => {
            const [rx, ry] = xy(proj, [32, 57]);
            const [ax, ay] = xy(proj, [-9, 47]);
            const blink = Math.sin(t * 6) > 0 ? 1 : 0.35;
            return (
              <g opacity={lin(t, 3, 3.5) * blink}>
                <Pin x={rx} y={ry} t={t} r={14} />
                <Pin x={ax} y={ay} t={t} r={14} />
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="*1917*" at={0.2} size={160} top={400} />
    </SceneFrame>
  );
};

export const S23Russia: React.FC = () => {
  const t = useT();
  const tsar = beat(23, "tsar");
  const bol = beat(23, "bolsheviks");
  const out = beat(23, "russia_out");
  const fall = ease(t, tsar, tsar + 1.2);
  const crowd = lin(t, 0.5, 3);
  return (
    <SceneFrame>
      <Stage>
        <path d="M860 520 L860 300 L1060 300 L1060 520 M820 520 L1100 520 L1100 620 M820 520 L820 620" />
        <g transform={`translate(${fall * 260} ${fall * 420}) rotate(${fall * 120} 960 240)`} opacity={1 - fall * 0.4}>
          <I.Crown x={900} y={190} s={1.2} />
        </g>
        {Array.from({ length: 16 }).map((_, i) => (
          <I.Person
            key={i}
            x={120 + i * 108}
            y={830 - (i % 2) * 40}
            s={0.85}
            opacity={lin(t, 0.3 + random(`c${i}`) * 2.5, 0.8 + random(`c${i}`) * 2.5) * crowd}
          />
        ))}
        <g opacity={lin(t, bol, bol + 0.6)} transform={`translate(0 ${ease(t, bol, bol + 1.5, 80, 0)})`} style={{ filter: RED_GLOW }}>
          <I.Flag x={1300} y={240} s={2.6} color={C.red} />
        </g>
        <g opacity={lin(t, out, out + 0.4)} transform={`translate(${ease(t, out, out + 2, 0, 420)} 0)`}>
          <I.Paper x={1400} y={600} s={1.4} />
        </g>
      </Stage>
      <Caption text="Russia: *revolution*" at={0.6} out={out - 0.4} size={84} top={70} />
      <Caption text="*March 1918:* Russia leaves the war" at={out} size={64} top={80} />
    </SceneFrame>
  );
};

const THREE_STATES: [number, number][] = [
  [-114.8, 32.5], [-111, 31.33], [-108.2, 31.33], [-106.5, 31.8], [-104.5, 29.6], [-103, 29],
  [-101.4, 29.8], [-99.5, 27.5], [-97.2, 25.9], [-97.4, 27.8], [-94, 29.7], [-93.8, 31],
  [-94.04, 33], [-94.5, 33.6], [-100, 34.56], [-100, 36.5], [-103, 36.5], [-103, 37],
  [-109.05, 37], [-114.05, 37], [-114.7, 36.1], [-114.6, 34.9], [-114.8, 32.5],
];

export const S24Telegram: React.FC = () => {
  const t = useT();
  const tex = beat(24, "texas");
  const cb = beat(24, "codebreakers");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="atlantic" strokes={{ USA: C.white, Mexico: C.white, Germany: C.white }}>
          {(proj) => {
            const d = THREE_STATES.map((p, i) => `${i ? "L" : "M"}${xy(proj, p).join(" ")}`).join(" ") + "Z";
            const route = arc(proj, PLACES.berlin, PLACES.mexicoCity, -0.18);
            const [mx, my] = xy(proj, [-35, 44]);
            return (
              <g>
                <path d={d} fill={C.red} fillOpacity={lin(t, tex, tex + 0.6) * 0.9} stroke={C.red} strokeOpacity={lin(t, tex, tex + 0.6)} />
                <DrawPath d={route} p={ease(t, 1.5, 6)} strokeWidth={5} />
                <g opacity={lin(t, cb, cb + 0.5)}>
                  <I.Magnifier x={mx - 70} y={my - 70} s={1.4} />
                </g>
              </g>
            );
          }}
        </WorldMap>
        <I.Paper x={120} y={720} s={2.2} p={ease(t, 0.3, 2)} />
      </Stage>
      <Caption text="The *Zimmermann* telegram" at={0.4} size={76} top={60} />
      <Caption text="Texas · New Mexico · Arizona" at={tex + 0.3} size={52} bottom={120} weight={500} />
    </SceneFrame>
  );
};

export const S25USWar: React.FC = () => {
  const t = useT();
  const war = beat(25, "us_war");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="atlantic" fills={t > war ? { USA: "rgba(242,242,242,0.22)" } : {}} strokes={{ USA: C.white }}>
          {(proj) => {
            const [sx, sy] = xy(proj, [-25, 47]);
            return (
              <g>
                <I.Submarine x={sx - 200 + lin(t, 0, 3, 0, 120)} y={sy + 40} s={1.4} opacity={lin(t, war - 0.5, war, 1, 0)} />
                <I.Ship x={sx + 40} y={sy - 30} s={1.2} opacity={lin(t, war - 0.5, war, 1, 0)} />
                <Flash x={sx + 100} y={sy + 20} at={2.2} t={t} s={1.2} />
                <DrawPath d={arc(proj, PLACES.washington, PLACES.paris, -0.15)} p={ease(t, war, war + 3)} strokeWidth={12} />
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="*6 April 1917*" at={war} size={96} bottom={120} />
    </SceneFrame>
  );
};

// ───────────────────────────── 1918 ─────────────────────────────

export const S26Spring: React.FC = () => {
  const t = useT();
  const ran = beat(26, "ran_out");
  const drain = ease(t, ran - 0.5, ran + 2.5);
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="europe" baseOpacity={0.8}>
          {(proj) => (
            <g>
              {[[30, 53], [27, 50], [32, 56]].map((p, i) => (
                <DrawPath key={i} d={arc(proj, p, [8 + i, 50 + i * 0.5], 0.08)} p={ease(t, 0.4 + i * 0.3, 3 + i * 0.3)} strokeWidth={10} />
              ))}
              <DrawPath d={line(proj, [6, 50], [1.5, 49.6])} p={ease(t, 3.5, ran)} stroke={C.red} strokeWidth={18} />
            </g>
          )}
        </WorldMap>
      </Stage>
      <Stage>
        {[I.Person, I.Bread, I.Hourglass].map((Ic, i) => (
          <g key={i} opacity={lin(t, ran - 1.5, ran - 1)}>
            <rect x={1340 + i * 170} y={760} width={120} height={200} rx={8} fill="rgba(0,0,0,0.75)" />
            <Ic x={1350 + i * 170} y={650} s={1} />
            <rect x={1352 + i * 170} y={772 + drain * 176} width={96} height={176 - drain * 176} fill={C.white} stroke="none" />
          </g>
        ))}
      </Stage>
      <Caption text="*Spring 1918*" at={0.3} size={96} top={60} />
    </SceneFrame>
  );
};

export const S27Collapse: React.FC = () => {
  const t = useT();
  const b = (n: BeatName) => beat(27, n);
  const kaiser = b("kaiser");
  const roll = ease(t, kaiser, kaiser + 2.5);
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="west" fills={{ Netherlands: t > kaiser ? "rgba(242,242,242,0.18)" : "rgba(0,0,0,0)" }}>
          {(proj) => {
            const front = WESTERN_FRONT.map((p) => xy(proj, p));
            const push = ease(t, 0.5, b("hundred_days") + 6, 0, 1);
            const d = front.map(([x, y], i) => `${i ? "L" : "M"}${x + push * 260} ${y - push * 60}`).join(" ");
            const [ax, ay] = xy(proj, PLACES.amiens);
            const [nx, ny] = xy(proj, [5.6, 52.1]);
            return (
              <g>
                <path d={d} stroke={C.red} strokeWidth={9} />
                {[0, 1, 2].map((i) => (
                  <DrawPath
                    key={i}
                    d={`M${ax + i * 160 - 40} ${ay + 120 - i * 60} l${180 + push * 120} ${-40}`}
                    p={ease(t, 0.6 + i * 0.6, 3 + i * 0.6)}
                    strokeWidth={12}
                  />
                ))}
                <g transform={`translate(${roll * (nx - 1300)} ${roll * (ny - 300)}) rotate(${roll * 360} 1350 350)`} opacity={lin(t, kaiser - 1.5, kaiser - 1)}>
                  <I.Crown x={1300} y={300} s={1} />
                </g>
              </g>
            );
          }}
        </WorldMap>
        <g opacity={lin(t, b("mutiny"), b("mutiny") + 0.4) * lin(t, kaiser - 0.4, kaiser, 1, 0)} transform={`rotate(${Math.sin(t * 4) * 14} 1650 700)`}>
          <I.Anchor x={1600} y={640} s={1.1} />
        </g>
      </Stage>
      <Caption text="Amiens, *8 Aug 1918*" at={0.4} out={b("black_day") - 0.3} size={80} top={60} />
      <Caption text="*Black day*" at={b("black_day")} out={b("hundred_days") + 2} size={110} top={60} />
      <Caption text="*9 Nov 1918:* Kaiser abdicates" at={kaiser} size={72} bottom={120} />
    </SceneFrame>
  );
};

export const S28Armistice: React.FC = () => {
  const t = useT();
  const signed = beat(28, "signed");
  const eleven = beat(28, "eleven");
  const ff = ease(t, eleven, eleven + 2.5);
  const totalMin = 5 * 60 + 10 + ff * (11 * 60 - (5 * 60 + 10));
  return (
    <SceneFrame>
      <Stage>
        {[180, 330, 1450, 1620, 1760].map((x, i) => (
          <I.Tree key={i} x={x} y={330 + (i % 2) * 40} s={2.6} opacity={0.6} />
        ))}
        <I.Carriage x={560} y={300} s={8} />
        <g opacity={lin(t, signed - 0.3, signed + 0.2)}>
          <I.Paper x={1180} y={640} s={1.6} />
          <g transform={`translate(${Math.sin(t * 10) * 10 * lin(t, signed, signed + 2)} 0)`}>
            <I.Pen x={1260} y={640} s={1.2} />
          </g>
        </g>
        <I.Clock x={180} y={720} s={2} hour={Math.floor(totalMin / 60)} minute={Math.floor(totalMin % 60)} />
      </Stage>
      <Caption text="Armistice signed, *5 AM*" at={signed} out={eleven - 0.3} size={76} top={70} />
      <Caption text="Ceasefire at *11:00*" at={eleven} size={84} top={70} />
    </SceneFrame>
  );
};

export const S29Gunther: React.FC = () => {
  const t = useT();
  const b = (n: BeatName) => beat(29, n);
  const shot = b("shot_1059");
  const run = lin(t, b("gunther"), shot, 0, 1);
  // clock runs from 05:10 to 10:59 by the moment he is shot, then freezes
  const mins = lin(t, 0, shot, 5 * 60 + 10, 10 * 60 + 59);
  const frozen = t >= shot;
  const fallen = ease(t, shot, shot + 0.6);
  return (
    <SceneFrame>
      <Stage>
        <path d="M0 760 L240 760 L270 860 L420 860 L450 760 L1450 760 L1480 860 L1640 860 L1670 760 L1920 760" />
        {!frozen
          ? Array.from({ length: 6 }).map((_, i) => {
              const at = (i * 1.7 + random(`fl${i}`) * 1.5) % 4.5;
              const cycle = (t % 4.5) - at;
              const o = cycle > 0 && cycle < 0.3 ? 1 - cycle / 0.3 : 0;
              return (
                <circle key={i} cx={300 + random(`fx${i}`) * 1300} cy={700 + random(`fy${i}`) * 40} r={14} fill={C.red} stroke="none" opacity={o * (1 - lin(t, b("gunther"), b("gunther") + 1))} style={{ filter: RED_GLOW }} />
              );
            })
          : null}
        <g opacity={lin(t, b("gunther") - 0.3, b("gunther") + 0.3)} transform={`rotate(${fallen * 85} ${400 + run * 760 + 50} 760)`}>
          <I.PersonRun x={330 + run * 760} y={620} s={1.5} color={fallen > 0.1 ? C.red : C.white} />
        </g>
        <g opacity={lin(t, b("wave"), b("wave") + 0.4)}>
          <I.PersonArmsUp x={1470} y={640} s={1.25} />
          <I.PersonArmsUp x={1570} y={650} s={1.25} />
        </g>
        <g style={frozen ? { filter: RED_GLOW } : undefined}>
          <I.Clock x={1600} y={70} s={2.4} hour={Math.floor(mins / 60)} minute={Math.floor(mins % 60)} color={frozen ? C.red : C.white} />
        </g>
        <Flash x={1180} y={680} at={shot} t={t} s={1.6} />
      </Stage>
      <Caption text="Henry *Gunther*" at={b("gunther") + 0.4} out={shot - 0.2} size={96} top={110} align="left" left={130} />
      <Caption text="*10:59*" at={shot} size={180} top={170} />
    </SceneFrame>
  );
};

export const S30Versailles: React.FC = () => {
  const t = useT();
  const five = beat(30, "five_years");
  const pal = lin(t, five - 0.4, five, 1, 0.15);
  return (
    <SceneFrame>
      <Stage>
        <g opacity={pal}>
          <I.Palace x={560} y={240} s={8} p={ease(t, 0.2, 2.5)} />
          <g opacity={lin(t, 3, 3.5)}>
            <I.Paper x={860} y={720} s={2} />
          </g>
        </g>
        {[["1914", 420], ["1919", 1060]].map(([yr, x]) => (
          <g key={yr} opacity={lin(t, five, five + 0.6)}>
            <I.Calendar x={Number(x)} y={330} s={4.4} />
            <text x={Number(x) + 220} y={620} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={84} fill={C.red} stroke="none" style={{ filter: RED_GLOW }}>
              28 JUNE
            </text>
            <text x={Number(x) + 220} y={740} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={70} fill={C.white} stroke="none">
              {yr}
            </text>
          </g>
        ))}
      </Stage>
      <Caption text="Treaty of *Versailles*" at={0.4} out={five - 0.3} size={96} top={80} />
      <Caption text="*5 years* to the day" at={five + 0.3} size={96} top={80} />
    </SceneFrame>
  );
};

export const S31Blame: React.FC = () => {
  const t = useT();
  const b = (n: BeatName) => beat(31, n);
  const foch = b("foch");
  const mapO = lin(t, foch - 0.4, foch + 0.2, 1, 0.15);
  return (
    <SceneFrame>
      <Stage style={{ opacity: mapO }}>
        <WorldMap view="west" fills={{ Germany: "rgba(242,242,242,0.12)" }} strokes={{ Germany: C.white }}>
          {(proj) => {
            const [gx, gy] = xy(proj, [10.5, 51.6]);
            return (
              <g>
                <g opacity={lin(t, b("land"), b("land") + 0.5)} transform={`translate(${-ease(t, b("land"), b("land") + 1.5, 0, 50)} 0)`}>
                  <DrawPath d={line(proj, [6.2, 49.4], [7.6, 48.0])} p={1} stroke={C.red} strokeWidth={14} />
                </g>
                <g opacity={lin(t, b("reparations"), b("reparations") + 0.5)}>
                  <I.Coins x={gx + 120} y={gy + 60} s={1.6} />
                </g>
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Appear at={b("blame")} out={foch - 0.4} style={{ left: 1180, top: 250, rotate: "-10deg" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 110, color: C.red, border: `8px solid ${C.red}`, padding: "0 30px", filter: RED_GLOW }}>
          BLAME
        </div>
      </Appear>
      <Caption text={'"A ceasefire for *twenty years*"'} at={foch + 0.2} size={90} top={360} />
      <Caption text="attributed to Ferdinand Foch" at={foch + 0.8} size={40} top={490} weight={500} />
      <Caption text="*20* years" at={b("almost_right")} size={64} top={600} />
    </SceneFrame>
  );
};

export const S32Stats: React.FC = () => {
  const t = useT();
  const b = (n: BeatName) => beat(32, n);
  const cards: { at: number; title: string; label: string; icon: React.ReactNode }[] = [
    {
      at: b("stat_65"),
      title: "65 million",
      label: "mobilised",
      icon: (
        <g>
          {Array.from({ length: 9 }).map((_, i) => (
            <I.Person key={i} x={40 + (i % 5) * 48} y={20 + Math.floor(i / 5) * 70} s={0.5} />
          ))}
        </g>
      ),
    },
    {
      at: b("stat_9"),
      title: "9 million+",
      label: "soldiers dead",
      icon: (
        <g>
          {Array.from({ length: 10 }).map((_, i) => (
            <I.Grave key={i} x={30 + (i % 5) * 50} y={20 + Math.floor(i / 5) * 70} s={0.5} />
          ))}
        </g>
      ),
    },
    {
      at: b("stat_empires"),
      title: "4 empires",
      label: "fell",
      icon: (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} opacity={lin(t, b("stat_empires") + 1 + i * 0.5, b("stat_empires") + 1.4 + i * 0.5, 1, 0.3)}>
              <I.Crown x={20 + i * 70} y={40} s={0.6} />
            </g>
          ))}
        </g>
      ),
    },
    {
      at: b("stat_2010"),
      title: "Oct 2010",
      label: "last payment",
      icon: <I.Calendar x={90} y={10} s={1.3} />,
    },
  ];
  return (
    <SceneFrame>
      {cards.map((c, i) => (
        <Appear key={c.title} at={c.at} style={{ left: 110 + i * 440, top: 260, width: 380, height: 560 }}>
          <div style={{ border: `3px solid ${C.white}`, borderRadius: 18, width: 380, height: 560, boxSizing: "border-box", padding: "30px 24px", textAlign: "center" }}>
            <svg viewBox="0 0 320 160" width={330} height={170} fill="none" stroke={C.white} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
              {c.icon}
            </svg>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 84, color: C.red, marginTop: 40, lineHeight: 1 }}>{c.title.toUpperCase()}</div>
            <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 46, color: C.white, marginTop: 18 }}>{c.label.toUpperCase()}</div>
          </div>
        </Appear>
      ))}
    </SceneFrame>
  );
};

export const S33Hospital: React.FC = () => {
  const t = useT();
  const fur = beat(33, "furious");
  const pulse = lin(t, fur, fur + 0.8) * (0.5 + 0.5 * Math.sin(t * 3));
  return (
    <SceneFrame>
      <div
        style={{
          position: "absolute",
          left: 1260,
          top: 280,
          width: 360,
          height: 360,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(245,197,66,0.35), rgba(245,197,66,0) 70%)",
          opacity: lin(t, 0.5, 2),
        }}
      />
      <Stage>
        <I.Bed x={500} y={300} s={7} />
        <path d="M612 646 L692 646" stroke={C.white} strokeWidth={14} opacity={lin(t, 1.5, 2.5)} />
        <I.Lamp x={1360} y={420} s={2} color={C.yellow} />
        <circle cx={640} cy={650} r={80} stroke={C.red} strokeWidth={4} opacity={pulse} style={{ filter: RED_GLOW }} />
      </Stage>
      <Caption text="*November 1918*" at={0.6} size={84} top={90} />
    </SceneFrame>
  );
};

export const S34Hitler: React.FC = () => {
  const ww2 = beat(34, "ww2");
  const endCard = timings.audioEnd - timings.scenes[33].start + 0.4;
  return (
    <SceneFrame>
      <Caption text="Adolf *Hitler*" at={0.3} out={endCard - 0.6} size={170} top={360} />
      <Caption text="1919 → *1939*" at={ww2 - 0.2} out={endCard - 0.6} size={64} top={580} weight={500} />
      <Appear at={endCard} style={{ left: 0, right: 0, top: 130, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 48, color: C.white, letterSpacing: "0.2em" }}>NEXT</div>
      </Appear>
      <Appear at={endCard + 0.3} style={{ left: 560, top: 230, width: 800, height: 450 }}>
        <div style={{ width: 800, height: 450, border: `4px solid ${C.white}`, borderRadius: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 96, color: C.white, lineHeight: 1 }}>WORLD WAR TWO</div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 72, color: C.red, marginTop: 12 }}>EXPLAINED</div>
        </div>
      </Appear>
    </SceneFrame>
  );
};
