import React from "react";
import { C, FONT, RED_GLOW } from "../ww1/theme";
import { Appear, Caption, DrawPath, SceneFrame, Stage } from "../ww1/kit";
import * as I from "../ww1/icons";
import * as J from "../ww2/icons2";
import * as K from "./icons3";
import { PLACES, WorldMap } from "../ww1/map";
import { Flash, Pin, Snow, arc, ease, lin, line, useT, xy } from "../ww1/scenes";
import { Stamp, StatCard } from "../ww2/scenes";
import timings from "./timings.json";

type BeatName = keyof typeof timings.beats;

/** Seconds from the start of `sceneId` until the named word-timed beat. */
const beat = (sceneId: number, name: BeatName) =>
  timings.beats[name] - timings.scenes[sceneId - 1].start;

/** Barbed wire drawn along a horizontal line, revealed left to right. */
const WireLine: React.FC<{ y: number; p: number; x0?: number; x1?: number }> = ({ y, p, x0 = 0, x1 = 1920 }) => {
  const end = x0 + (x1 - x0) * p;
  const n = Math.floor((end - x0) / 60);
  return (
    <g>
      <path d={`M${x0} ${y} L${end} ${y}`} />
      {Array.from({ length: n }).map((_, i) => (
        <path key={i} d={`M${x0 + i * 60 + 22} ${y - 12} L${x0 + i * 60 + 38} ${y + 12} M${x0 + i * 60 + 38} ${y - 12} L${x0 + i * 60 + 22} ${y + 12}`} />
      ))}
    </g>
  );
};

// ───────────────────────────── HOOK ─────────────────────────────

export const C01Wall: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame>
      <Stage>
        <J.City x={120} y={180} s={4} opacity={0.6} />
        <J.City x={1300} y={180} s={4} opacity={0.6} />
        <WireLine y={640} p={ease(t, 0.2, 2.4)} />
      </Stage>
      <Caption text="*Overnight*" at={1.2} size={110} bottom={150} />
    </SceneFrame>
  );
};

export const C02Days: React.FC = () => {
  const t = useT();
  const day = Math.min(13, Math.max(1, Math.round(lin(t, 0.3, 3.2, 1, 13))));
  return (
    <SceneFrame>
      <Stage>
        <I.Calendar x={560} y={240} s={4.2} />
        <text x={770} y={650} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={170} fill={C.red} stroke="none" style={{ filter: RED_GLOW }}>
          {day}
        </text>
        <J.Missile x={1180} y={260} s={4.6} />
      </Stage>
      <Caption text="*13* days" at={2.8} size={100} bottom={110} />
    </SceneFrame>
  );
};

export const C03Computer: React.FC = () => {
  const t = useT();
  const blink = Math.sin(t * 10) > 0 ? 1 : 0.2;
  return (
    <SceneFrame>
      <Stage>
        <K.Monitor x={620} y={170} s={6.8} />
        <I.Person x={300} y={520} s={3.2} />
      </Stage>
      <Appear at={0.4} style={{ left: 700, top: 330, width: 520, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 110, color: C.red, opacity: blink, filter: RED_GLOW }}>LAUNCH</div>
      </Appear>
    </SceneFrame>
  );
};

export const C04Title: React.FC = () => {
  const t = useT();
  const ruins = beat(4, "ruins");
  const flag = beat(4, "flag_down");
  return (
    <SceneFrame>
      <Caption text="The Cold War" size={190} top={220} />
      <Caption text="*Explained*" at={0.5} size={110} top={430} />
      <Caption text="1945 – 1991" at={1.0} size={52} top={570} weight={500} />
      <Stage>
        <g opacity={lin(t, ruins, ruins + 0.5)}>
          <J.City x={400} y={700} s={2.4} />
        </g>
        <g opacity={lin(t, flag, flag + 0.4)}>
          <K.Spire x={1260} y={680} s={2.6} />
          <path d={`M1390 690 L1390 ${560 + ease(t, flag + 0.3, flag + 2.5, 0, 120)}`} />
          <path d={`M1390 ${560 + ease(t, flag + 0.3, flag + 2.5, 0, 120)} l60 0 l0 36 l-60 0`} fill={C.red} stroke={C.red} />
        </g>
      </Stage>
    </SceneFrame>
  );
};

// ───────────────────────────── 1945–1949 ─────────────────────────────

export const C05Winners: React.FC = () => {
  const t = useT();
  const am = beat(5, "america_believed");
  const so = beat(5, "soviet_party");
  const st = beat(5, "stalin");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="atlantic" strokes={{ USA: C.white, USSR: C.white }} fills={{ ...(t > am ? { USA: "rgba(242,242,242,0.25)" } : {}), ...(t > so ? { USSR: "rgba(229,50,45,0.45)" } : {}) }}>
          {(proj) => (
            <g opacity={lin(t, st, st + 0.6)}>
              {[[14, 52], [19, 50], [21, 47], [25, 45], [23, 42]].map((p, i) => {
                const [x, y] = xy(proj, p);
                return <circle key={i} cx={x} cy={y} r={14} fill={C.red} stroke="none" opacity={lin(t, st + i * 0.3, st + 0.3 + i * 0.3)} />;
              })}
            </g>
          )}
        </WorldMap>
        <g opacity={lin(t, 0.3, 0.8) * lin(t, am - 0.4, am, 1, 0)}>
          <rect x={660} y={380} width={600} height={260} fill="rgba(0,0,0,0.85)" stroke="none" />
          <J.Handshake x={760} y={330} s={4} />
        </g>
      </Stage>
      <Caption text="*1945*: two winners" at={0.3} out={am - 0.4} size={84} top={70} />
      <Caption text="Elections · free markets" at={am + 0.2} out={so - 0.3} size={64} top={70} />
      <Caption text="One party · *communism*" at={so + 0.2} out={st - 0.3} size={64} top={70} />
      <Caption text="Stalin's *buffer*" at={st + 0.3} size={84} top={70} />
    </SceneFrame>
  );
};

export const C06IronCurtain: React.FC = () => {
  const t = useT();
  const fu = beat(6, "fulton");
  const ic = beat(6, "iron_curtain");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="europe" strokes={{ EasternBloc: C.white, USSR: C.white }} fills={{ EasternBloc: `rgba(229,50,45,${0.5 * lin(t, 0.4, 3)})`, USSR: "rgba(229,50,45,0.3)" }}>
          {(proj) => <DrawPath d={line(proj, PLACES.stettin, PLACES.trieste)} p={ease(t, ic, ic + 2)} strokeWidth={14} />}
        </WorldMap>
      </Stage>
      <Caption text="Fulton, Missouri · *5 March 1946*" at={fu + 0.2} out={ic - 0.3} size={64} top={70} />
      <Caption text={'"An *iron curtain*"'} at={ic + 0.3} size={96} top={70} />
    </SceneFrame>
  );
};

export const C07Blockade: React.FC = () => {
  const t = useT();
  const zone = beat(7, "berlin_zone");
  const cut = beat(7, "cut_roads");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="central" strokes={{ Germany: C.white }}>
          {(proj) => {
            const [bx, by] = xy(proj, PLACES.berlin);
            const roads: [number, number][] = [[8.8, 53.1], [9.7, 52.4], [9.9, 51.5], [11.6, 50.9]];
            return (
              <g>
                <g opacity={lin(t, zone, zone + 0.5)}>
                  <circle cx={bx} cy={by} r={50} fill="rgba(242,242,242,0.15)" />
                  <path d={`M${bx} ${by - 50} L${bx} ${by + 50}`} strokeDasharray="8 10" />
                </g>
                {roads.map((p, i) => {
                  const [x, y] = xy(proj, p);
                  const mx = (x + bx) / 2;
                  const my = (y + by) / 2;
                  return (
                    <g key={i}>
                      <path d={`M${x} ${y} L${bx - 50} ${by}`} strokeWidth={6} opacity={0.8} />
                      <g opacity={lin(t, cut + i * 0.3, cut + 0.3 + i * 0.3)} style={{ filter: RED_GLOW }}>
                        <I.Cross x={mx - 30} y={my - 30} s={0.6} color={C.red} />
                      </g>
                    </g>
                  );
                })}
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="*Berlin*" at={0.3} out={cut - 0.3} size={110} top={70} />
      <Caption text="Blockade, *June 1948*" at={cut + 0.3} size={84} top={70} />
    </SceneFrame>
  );
};

export const C08Airlift: React.FC = () => {
  const t = useT();
  const tons = beat(8, "two_million");
  const nato = beat(8, "nato");
  return (
    <SceneFrame>
      <Stage>
        {Array.from({ length: 7 }).map((_, i) => {
          const p = ((t * 0.18 + i / 7) % 1);
          return <J.Plane key={i} x={-200 + p * 2300} y={180 + (i % 3) * 120 + p * 80} s={1} />;
        })}
        <J.City x={1340} y={520} s={4.2} />
        <g opacity={lin(t, nato, nato + 0.5)}>
          <circle cx={420} cy={720} r={150} />
          <path d="M420 570 L420 870 M270 720 L570 720 M420 600 L460 720 L420 840 L380 720 Z" fill="rgba(242,242,242,0.2)" />
        </g>
      </Stage>
      <Caption text="The *airlift*" at={0.3} out={tons - 0.3} size={110} top={60} />
      <Caption text="*2,000,000+* tons" at={tons + 0.2} out={nato - 0.3} size={96} top={60} />
      <Caption text="*1949*: NATO" at={nato + 0.3} size={96} top={60} />
    </SceneFrame>
  );
};

export const C09Bomb: React.FC = () => {
  const t = useT();
  const sb = beat(9, "soviet_bomb");
  const ch = beat(9, "china");
  const hb = beat(9, "h_bomb");
  const ar = beat(9, "arms_race");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, hb - 0.4, hb, 1, 0) }}>
        <WorldMap view="eurasia" strokes={{ USSR: C.white, China: C.white }} fills={{ USSR: "rgba(229,50,45,0.4)", ...(t > ch ? { China: "rgba(229,50,45,0.6)" } : {}) }}>
          {(proj) => {
            const [x, y] = xy(proj, [78, 50.4]);
            return (
              <g opacity={lin(t, sb, sb + 0.5) * lin(t, ch - 0.3, ch, 1, 0.4)}>
                <J.AtomCloud x={x - 90} y={y - 170} s={1.8} />
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Stage style={{ opacity: lin(t, hb, hb + 0.5) }}>
        <J.AtomCloud x={300} y={460} s={4} />
        <g transform={`translate(1100 980) scale(${0.3 + ease(t, hb, hb + 2.5) * 0.7}) translate(-1100 -980)`}>
          <J.AtomCloud x={800} y={180} s={8} color={C.red} />
        </g>
      </Stage>
      <Caption text="*Aug 1949*: Soviet bomb" at={sb + 0.2} out={ch - 0.3} size={72} top={60} />
      <Caption text="*Oct 1949*: China" at={ch + 0.2} out={hb - 0.3} size={72} top={60} />
      <Caption text="*1952*: hydrogen bomb" at={hb + 0.2} out={ar - 0.2} size={72} top={60} />
      <Caption text="The *arms race*" at={ar} size={96} top={60} />
    </SceneFrame>
  );
};

// ───────────────────────────── 1950–1962 ─────────────────────────────

export const C10Korea: React.FC = () => {
  const t = useT();
  const inv = beat(10, "korea_invade");
  const ch = beat(10, "chinese");
  const st = beat(10, "stopped");
  const nt = beat(10, "no_treaty");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="korea" strokes={{ NorthKorea: C.white, SouthKorea: C.white }} fills={{ NorthKorea: "rgba(229,50,45,0.45)", SouthKorea: "rgba(242,242,242,0.15)" }}>
          {(proj) => {
            const y38 = xy(proj, [126, 38])[1];
            const front = ease(t, inv, ch, 0, 1) - ease(t, ch, st, 0, 1.0);
            const fy = y38 + front * 260;
            return (
              <g>
                <DrawPath d={arc(proj, PLACES.pyongyang, [127.5, 36.3], 0.1)} p={ease(t, inv, inv + 2)} stroke={C.red} strokeWidth={14} />
                <path d={`M600 ${fy} L1500 ${fy}`} stroke={C.red} strokeWidth={6} strokeDasharray="20 14" opacity={lin(t, inv + 2, inv + 2.5)} />
                <g opacity={lin(t, ch, ch + 0.5)}>
                  <Snow t={t} count={30} opacity={0.6} />
                </g>
                <path d={`M600 ${y38} L1500 ${y38}`} strokeWidth={8} opacity={lin(t, st, st + 0.6)} />
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="Korea, *1950*" at={inv} out={st - 0.3} size={96} top={60} />
      <Caption text="Back where it *started*" at={st + 0.3} out={nt - 0.3} size={84} top={60} />
      <Caption text="Still *no peace treaty*" at={nt} size={84} top={60} />
    </SceneFrame>
  );
};

export const C11Sputnik: React.FC = () => {
  const t = useT();
  const sp = beat(11, "sputnik");
  const beep = beat(11, "beep");
  const ny = beat(11, "new_york");
  const ga = beat(11, "gagarin");
  const a = t * 1.2;
  return (
    <SceneFrame>
      <Stage>
        <K.Earth x={760} y={340} s={4} />
        <ellipse cx={960} cy={540} rx={420} ry={150} opacity={0.35} />
        <g opacity={lin(t, sp, sp + 0.5)}>
          <K.Sputnik x={960 + Math.cos(a) * 420 - 30} y={540 + Math.sin(a) * 150 - 30} s={0.8} />
        </g>
        <g opacity={lin(t, ga, ga + 0.5)}>
          <I.Person x={960 + Math.cos(a + 3.1) * 420 - 30} y={540 + Math.sin(a + 3.1) * 150 - 40} s={0.8} color={C.red} />
        </g>
      </Stage>
      <Appear at={beep} out={ny - 0.2} style={{ left: 1320, top: 260 }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 80, color: C.red, opacity: Math.sin(t * 8) > 0 ? 1 : 0.3 }}>BEEP</div>
      </Appear>
      <Caption text="Sputnik, *4 Oct 1957*" at={sp + 0.2} out={ga - 0.3} size={84} top={60} />
      <Caption text="*1961*: Yuri Gagarin" at={ga + 0.2} size={84} top={60} />
    </SceneFrame>
  );
};

export const C12BerlinWall: React.FC = () => {
  const t = useT();
  const esc = beat(12, "escaped");
  const wire = beat(12, "wire");
  const split = beat(12, "split");
  const conc = beat(12, "concrete");
  const wall = lin(t, conc, conc + 2.5);
  return (
    <SceneFrame>
      <Stage>
        <J.City x={80} y={230} s={4} opacity={0.6} />
        <J.City x={1380} y={230} s={4} opacity={0.6} />
        {t < wire
          ? Array.from({ length: 8 }).map((_, i) => (
              <I.PersonRun key={i} x={(((t - esc) * 160 + i * 140) % 1500) + 100} y={700} s={0.9} opacity={lin(t, esc, esc + 0.5)} />
            ))
          : null}
        <g transform="translate(960 0) rotate(90 0 0) translate(0 -960)">
          <WireLine y={960} p={ease(t, wire, wire + 2)} x0={140} x1={1000} />
        </g>
        <g opacity={lin(t, split, split + 0.6)}>
          <I.Person x={760} y={640} s={1.3} />
          <I.Person x={1080} y={640} s={1.3} />
        </g>
        <rect x={930} y={1000 - wall * 860} width={60} height={wall * 860} fill="rgba(242,242,242,0.85)" stroke="none" />
      </Stage>
      <Caption text="*13 August 1961*" at={wire + 0.2} out={conc - 0.3} size={84} top={50} />
      <Caption text="The Berlin *Wall*" at={conc + 0.3} size={96} top={50} />
    </SceneFrame>
  );
};

export const C13Cuba: React.FC = () => {
  const t = useT();
  const found = beat(13, "cuba_found");
  const ninety = beat(13, "ninety");
  const ships = beat(13, "ships");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="caribbean" strokes={{ USA: C.white, Cuba: C.white }} fills={{ Cuba: "rgba(229,50,45,0.35)" }}>
          {(proj) => {
            const [hx, hy] = xy(proj, [-81, 22.6]);
            const [mx, my] = xy(proj, PLACES.miami);
            return (
              <g>
                <g opacity={lin(t, found, found + 0.5)}>
                  {[0, 1, 2].map((i) => (
                    <J.Missile key={i} x={hx - 120 + i * 70} y={hy - 90} s={0.9} color={C.red} />
                  ))}
                </g>
                <g opacity={lin(t, ninety, ninety + 0.5)}>
                  <path d={`M${hx} ${hy - 80} L${mx} ${my + 20}`} strokeDasharray="12 12" />
                  <Pin x={mx} y={my} t={t} r={10} />
                </g>
                {Array.from({ length: 8 }).map((_, i) => {
                  const a = (i / 8) * Math.PI * 2;
                  return (
                    <I.Ship key={i} x={hx + Math.cos(a) * 360 - 40} y={hy + Math.sin(a) * 200 - 30} s={0.7} opacity={lin(t, ships + i * 0.15, ships + 0.4 + i * 0.15)} />
                  );
                })}
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="Cuba, *Oct 1962*" at={0.3} out={ninety - 0.3} size={96} top={50} />
      <Caption text="*90 miles* from Florida" at={ninety + 0.2} size={84} top={50} />
    </SceneFrame>
  );
};

export const C14Arkhipov: React.FC = () => {
  const t = useT();
  const depth = beat(14, "depth");
  const torp = beat(14, "torpedo");
  const three = beat(14, "three");
  const no = beat(14, "arkhipov");
  const deal = beat(14, "deal");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, three - 0.4, three, 1, 0) }}>
        <path d="M0 300 Q240 280 480 300 T960 300 T1440 300 T1920 300" />
        <I.Submarine x={660} y={560} s={6} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <circle cx={500 + i * 300} cy={360 + ((t - depth - i * 0.6) * 160)} r={18} opacity={t > depth + i * 0.6 ? 1 : 0} />
            <Flash x={500 + i * 300} y={520} at={depth + i * 0.6 + 1.4} t={t} s={0.9} />
          </g>
        ))}
        <g opacity={lin(t, torp, torp + 0.5)} style={{ filter: RED_GLOW }}>
          <I.Torpedo x={1250} y={760} s={2} color={C.red} />
        </g>
      </Stage>
      <Stage style={{ opacity: lin(t, three, three + 0.5) * lin(t, deal - 0.4, deal, 1, 0) }}>
        {[0, 1, 2].map((i) => (
          <I.Person key={i} x={540 + i * 330} y={380} s={2.6} color={i === 2 && t > no ? C.red : C.white} />
        ))}
        {[0, 1].map((i) => (
          <path key={i} d={`M${600 + i * 330} 720 l20 20 l40 -50`} strokeWidth={8} opacity={lin(t, three + 1 + i * 0.4, three + 1.3 + i * 0.4)} />
        ))}
      </Stage>
      <Stage style={{ opacity: lin(t, deal, deal + 0.5) }}>
        <I.Ship x={360} y={480} s={3} />
        <path d="M760 620 L1100 620 M1060 590 L1100 620 L1060 650" />
        <J.Missile x={1180} y={420} s={2.6} opacity={0.4} />
      </Stage>
      <Caption text="*27 Oct 1962*" at={depth} out={three - 0.3} size={84} top={60} />
      <Caption text="Needs *3* officers" at={three + 0.3} out={no - 0.2} size={84} top={60} />
      <Caption text="Vasili Arkhipov: *no*" at={no + 0.2} out={deal - 0.3} size={96} top={60} />
      <Caption text="The missiles *go home*" at={deal + 0.3} size={84} top={60} />
    </SceneFrame>
  );
};

// ───────────────────────────── 1963–1985 ─────────────────────────────

export const C15Hotline: React.FC = () => {
  const t = useT();
  const red = beat(15, "red_phone");
  const tp = beat(15, "teleprinter");
  const msg = "MOSCOW TO WASHINGTON";
  const n = Math.floor(lin(t, tp + 0.4, tp + 3, 0, msg.length));
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, tp - 0.3, tp, 1, 0) }}>
        <path d="M200 540 L1720 540" strokeDasharray="16 16" opacity={lin(t, 0.4, 1)} />
        <circle cx={200} cy={540} r={20} fill={C.white} />
        <circle cx={1720} cy={540} r={20} fill={C.red} stroke={C.red} />
        <g opacity={lin(t, red, red + 0.4)}>
          <K.Phone x={760} y={330} s={4} color={C.red} />
        </g>
      </Stage>
      <Stage style={{ opacity: lin(t, tp, tp + 0.4) }}>
        <K.Teleprinter x={710} y={300} s={5} />
      </Stage>
      <Appear at={tp + 0.4} style={{ left: 0, right: 0, bottom: 120, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 64, letterSpacing: "0.15em", color: C.white }}>{msg.slice(0, n)}</div>
      </Appear>
      <Caption text="The *hotline*, 1963" at={0.3} size={96} top={60} />
      <Stamp text="MYTH" at={red + 1.2} out={tp - 0.3} left={1180} top={300} size={100} />
    </SceneFrame>
  );
};

export const C16Vietnam: React.FC = () => {
  const t = useT();
  const d58 = beat(16, "dead_58k");
  const sg = beat(16, "saigon");
  return (
    <SceneFrame>
      <Stage>
        {[60, 260, 1460, 1660].map((x, i) => (
          <I.Tree key={i} x={x} y={430 + (i % 2) * 60} s={3.4} opacity={0.6} />
        ))}
        {[0, 1, 2].map((i) => (
          <K.Helicopter key={i} x={-300 + ((t * 120 + i * 500) % 2300)} y={180 + i * 110} s={1.4} />
        ))}
        <g opacity={lin(t, d58, d58 + 0.6)}>
          {Array.from({ length: 12 }).map((_, i) => (
            <I.Grave key={i} x={600 + (i % 6) * 120} y={640 + Math.floor(i / 6) * 140} s={0.8} />
          ))}
        </g>
      </Stage>
      <Caption text="*Vietnam*" at={0.4} out={d58 - 0.3} size={120} top={60} />
      <Caption text="*58,000+* Americans dead" at={d58 + 0.2} out={sg - 0.3} size={84} top={60} />
      <Caption text="*1975*: Saigon falls" at={sg + 0.2} size={84} top={60} />
    </SceneFrame>
  );
};

export const C17Moon: React.FC = () => {
  const t = useT();
  const w = beat(17, "weapons");
  const wh = beat(17, "warheads");
  const count = Math.round(lin(t, wh, wh + 3, 0, 70000));
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, w - 0.4, w, 1, 0) }}>
        <K.Moon x={560} y={200} s={8} />
        <g opacity={lin(t, 2, 2.6)}>
          <I.Flag x={900} y={150} s={1.6} />
        </g>
      </Stage>
      <Stage style={{ opacity: lin(t, w, w + 0.5) }}>
        {Array.from({ length: 40 }).map((_, i) => (
          <J.Missile key={i} x={120 + (i % 20) * 86} y={560 + Math.floor(i / 20) * 200} s={1.3} opacity={lin(t, w + i * 0.05, w + 0.3 + i * 0.05)} color={i % 2 ? C.red : C.white} />
        ))}
      </Stage>
      <Caption text="*20 July 1969*" at={0.4} out={w - 0.3} size={96} top={60} />
      <Appear at={wh} style={{ left: 0, right: 0, top: 200, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 150, color: C.red, filter: RED_GLOW }}>{count.toLocaleString("en-GB")}</div>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 56, color: C.white }}>NUCLEAR WARHEADS</div>
      </Appear>
    </SceneFrame>
  );
};

export const C18Petrov: React.FC = () => {
  const t = useT();
  const al = beat(18, "alarm");
  const pe = beat(18, "petrov");
  const er = beat(18, "error");
  const su = beat(18, "sunlight");
  const blink = t > al && t < er ? (Math.sin(t * 10) > 0 ? 1 : 0.2) : t >= er ? 0.25 : 0;
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, su - 0.4, su, 1, 0) }}>
        <K.Monitor x={560} y={140} s={6.4} />
        <I.Person x={1340} y={540} s={3.2} opacity={lin(t, pe, pe + 0.5)} />
      </Stage>
      <Appear at={al} out={su - 0.4} style={{ left: 620, top: 300, width: 520, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 100, color: C.red, opacity: blink, filter: RED_GLOW }}>LAUNCH</div>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 52, color: C.red, opacity: blink }}>5 MISSILES</div>
      </Appear>
      <Stage style={{ opacity: lin(t, su, su + 0.6) }}>
        <circle cx={1500} cy={260} r={90} stroke={C.yellow} />
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return <path key={i} d={`M${1500 + Math.cos(a) * 120} ${260 + Math.sin(a) * 120} L${1500 + Math.cos(a) * 160} ${260 + Math.sin(a) * 160}`} stroke={C.yellow} />;
        })}
        <path d="M300 640 Q340 580 420 600 Q470 540 560 580 Q640 560 660 630 Q700 680 620 700 L320 700 Q260 690 300 640 Z" />
        <path d="M1500 360 L520 620" stroke={C.yellow} strokeDasharray="14 14" />
        <K.Sputnik x={180} y={240} s={1.4} />
      </Stage>
      <Caption text="*26 Sept 1983*" at={0.3} out={pe - 0.3} size={84} top={50} />
      <Caption text="Stanislav *Petrov*" at={pe + 0.3} out={su - 0.3} size={84} top={50} />
      <Caption text="A false alarm: *sunlight*" at={su + 0.4} size={84} top={50} />
    </SceneFrame>
  );
};

// ───────────────────────────── 1979–1991 ─────────────────────────────

export const C19Decline: React.FC = () => {
  const t = useT();
  const af = beat(19, "afghanistan");
  const gb = beat(19, "gorbachev");
  const rg = beat(19, "reagan");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, gb - 0.4, gb, 1, 0) }}>
        <K.Mountain2 x={360} y={360} s={5} />
        <K.Mountain2 x={900} y={420} s={4} opacity={0.6} />
        <g opacity={lin(t, af, af + 0.5)}>
          <I.Tank x={760} y={760} s={1.6} color={C.red} />
        </g>
      </Stage>
      <Stage style={{ opacity: lin(t, gb, gb + 0.5) * lin(t, rg - 0.4, rg, 1, 0) }}>
        <J.Podium x={760} y={300} s={4.4} />
      </Stage>
      <Stage style={{ opacity: lin(t, rg, rg + 0.5) }}>
        <rect x={160} y={560} width={1600} height={240} fill="rgba(242,242,242,0.08)" />
        {Array.from({ length: 16 }).map((_, i) => (
          <path key={i} d={`M${160 + i * 100} 560 L${160 + i * 100} 800`} opacity={0.4} />
        ))}
        <J.Podium x={860} y={250} s={2.6} />
      </Stage>
      <Caption text="Afghanistan, *1979*" at={af + 0.2} out={gb - 0.3} size={84} top={60} />
      <Caption text="*1985*: Mikhail Gorbachev" at={gb + 0.3} out={rg - 0.3} size={84} top={60} />
      <Caption text={'"Tear down this *wall*"'} at={rg + 0.6} size={96} top={60} />
    </SceneFrame>
  );
};

export const C20Mistake: React.FC = () => {
  const t = useT();
  const sc = beat(20, "schabowski");
  const im = beat(20, "immediately");
  const nm = beat(20, "not_meant");
  const ru = beat(20, "rushed");
  const ga = beat(20, "gates");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, ru - 0.4, ru, 1, 0) }}>
        <path d="M300 640 L1620 640" />
        <K.Microphone x={900} y={420} s={2} />
        <I.Person x={860} y={300} s={2.4} opacity={lin(t, sc, sc + 0.5)} />
        <I.Paper x={1100} y={500} s={1.4} />
      </Stage>
      <Appear at={im} out={ru - 0.4} style={{ left: 0, right: 0, top: 740, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 120, color: C.red, filter: RED_GLOW }}>"IMMEDIATELY"</div>
      </Appear>
      <Stamp text="MISTAKE" at={nm + 0.2} out={ru - 0.4} left={1250} top={260} size={84} />
      <Stage style={{ opacity: lin(t, ru, ru + 0.5) }}>
        <g transform={`translate(${-ease(t, ga, ga + 2, 0, 260)} 0)`}>
          <K.Barrier x={700} y={420} s={3} />
        </g>
        {Array.from({ length: 18 }).map((_, i) => (
          <I.Person key={i} x={100 + i * 95 + ease(t, ga, ga + 4, 0, 200) * (i % 2 ? 1 : 0.6)} y={720 - (i % 3) * 30} s={0.95} />
        ))}
      </Stage>
      <Caption text="*9 Nov 1989*" at={0.3} out={im - 0.3} size={96} top={60} />
      <Caption text="The wall *opens*" at={ga + 0.2} size={110} top={60} />
    </SceneFrame>
  );
};

export const C21End: React.FC = () => {
  const t = useT();
  const res = beat(21, "resigned");
  const kr = beat(21, "kremlin");
  const gone = beat(21, "gone");
  const lower = ease(t, kr, gone, 0, 360);
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, res - 0.4, res, 1, 0) }}>
        <WorldMap view="central" strokes={{ Germany: C.white }} fills={{ Germany: "rgba(242,242,242,0.25)" }} />
      </Stage>
      <Stage style={{ opacity: lin(t, res, res + 0.5) }}>
        <K.Spire x={560} y={260} s={7} />
        <path d="M1100 900 L1100 200" strokeWidth={6} />
        <rect x={1104} y={210 + lower} width={220} height={130} fill={C.red} stroke={C.red} style={{ filter: RED_GLOW }} />
      </Stage>
      <Caption text="*1990*: one Germany" at={0.3} out={res - 0.3} size={96} top={60} />
      <Caption text="*25 Dec 1991*" at={res + 0.2} size={96} top={60} />
      <Caption text="The Soviet Union is *gone*" at={gone + 0.2} size={64} top={190} />
    </SceneFrame>
  );
};

export const C22Stats: React.FC = () => (
  <SceneFrame>
    <StatCard
      at={beat(22, "stat_years")}
      left={110}
      title="40+ years"
      label="of cold war"
      icon={<g><I.Calendar x={110} y={10} s={1.3} /></g>}
    />
    <StatCard
      at={beat(22, "stat_wall")}
      left={550}
      title="140+"
      label="died at the wall"
      icon={<g>{Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${40 + i * 48} 20 L${40 + i * 48} 140`} />)}<path d="M20 80 L300 80" /></g>}
    />
    <StatCard
      at={beat(22, "stat_warheads")}
      left={990}
      title="~70,000"
      label="nuclear warheads"
      icon={<g>{[0, 1, 2, 3].map((i) => <J.Missile key={i} x={30 + i * 70} y={20} s={1.2} />)}</g>}
    />
    <StatCard
      at={beat(22, "stat_never")}
      left={1430}
      title="Zero"
      label="direct wars between them"
      icon={<g><J.Handshake x={90} y={10} s={1.4} /></g>}
    />
  </SceneFrame>
);

export const C23Krikalev: React.FC = () => {
  const t = useT();
  const kr = beat(23, "krikalev");
  const lf = beat(23, "left");
  const ld = beat(23, "landed");
  const endCard = timings.audioEnd - timings.scenes[22].start + 0.4;
  const a = t * 0.5;
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, endCard - 0.6, endCard, 1, 0) }}>
        <K.Earth x={660} y={240} s={6} />
        <g opacity={lin(t, kr, kr + 0.5)}>
          <K.SpaceStation x={960 + Math.cos(a) * 520 - 60} y={540 + Math.sin(a) * 200 - 60} s={1.2} />
        </g>
        <g opacity={lin(t, lf, lf + 0.5)}>
          <rect x={120} y={120} width={150} height={100} fill={t > ld ? "rgba(229,50,45,0.15)" : C.red} stroke={C.red} />
          {t > ld ? <I.Cross x={120} y={95} s={1.5} color={C.white} /> : null}
        </g>
      </Stage>
      <Caption text="Sergei *Krikalev*" at={kr + 0.3} out={ld - 0.3} size={96} top={60} />
      <Caption text="Came home to a *different country*" at={ld + 0.3} out={endCard - 0.6} size={72} top={60} />
      <Appear at={endCard} style={{ left: 0, right: 0, top: 130, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 48, color: C.white, letterSpacing: "0.2em" }}>NEXT</div>
      </Appear>
      <Appear at={endCard + 0.3} style={{ left: 560, top: 230, width: 800, height: 450 }}>
        <div style={{ width: 800, height: 450, border: `4px solid ${C.white}`, borderRadius: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 104, color: C.white, lineHeight: 1 }}>THE SPACE RACE</div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 72, color: C.red, marginTop: 12 }}>EXPLAINED</div>
        </div>
      </Appear>
    </SceneFrame>
  );
};

