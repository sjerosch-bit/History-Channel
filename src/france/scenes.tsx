import React from "react";
import { C, FONT, RED_GLOW } from "../ww1/theme";
import { Appear, Caption, DrawPath, SceneFrame, Stage } from "../ww1/kit";
import * as I from "../ww1/icons";
import * as J from "../ww2/icons2";
import { PLACES, WorldMap } from "../ww1/map";
import { Flash, Pin, arc, ease, lin, useT, xy } from "../ww1/scenes";
import { Stamp } from "../ww2/scenes";
import { EndCard, endCardAt, makeBeat } from "../series/common";
import timings from "./timings.json";

const beat = makeBeat(timings);

/** Small fields bounded by hedges (the bocage), seen from above. */
const Bocage: React.FC<{ opacity?: number }> = ({ opacity = 0.8 }) => (
  <g opacity={opacity}>
    {Array.from({ length: 24 }).map((_, i) => {
      const x = 80 + (i % 6) * 300 + (Math.floor(i / 6) % 2) * 60;
      const y = 120 + Math.floor(i / 6) * 230;
      return (
        <path
          key={i}
          d={`M${x} ${y} Q${x + 130} ${y - 20} ${x + 260} ${y} Q${x + 280} ${y + 100} ${x + 250} ${y + 200} Q${x + 120} ${y + 220} ${x - 10} ${y + 200} Q${x - 20} ${y + 100} ${x} ${y} Z`}
          strokeWidth={10}
          strokeDasharray="4 10"
        />
      );
    })}
  </g>
);

/** Eiffel tower outline. */
const Eiffel: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = C.white }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color}>
    <path d="M100 0 L100 40 M100 40 L60 400 M100 40 L140 400 M70 300 L130 300 M80 200 L120 200 M40 400 Q100 330 160 400 M20 400 L180 400" vectorEffect="non-scaling-stroke" />
  </g>
);

export const F01Hedges: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame>
      <Stage>
        <Bocage opacity={lin(t, 0, 1)} />
      </Stage>
    </SceneFrame>
  );
};

export const F02Order: React.FC = () => {
  return (
    <SceneFrame>
      <Stage>
        <Eiffel x={860} y={340} s={1.4} />
        <I.Paper x={1220} y={420} s={2} />
      </Stage>
      <Stamp text="NOT CARRIED OUT" at={1.4} left={260} top={300} size={76} />
    </SceneFrame>
  );
};

export const F03Garrison: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame>
      <Stage>
        <path d="M0 640 Q480 600 960 640 T1920 640" />
        <J.Bunker x={760} y={360} s={4} />
        <I.Flag x={980} y={160} s={1.6} color={C.red} opacity={lin(t, 0.6, 1)} />
      </Stage>
      <Caption text="After the war *ended*" at={1.4} size={84} bottom={90} />
    </SceneFrame>
  );
};

export const F04Title: React.FC = () => {
  const t = useT();
  const no = beat(4, "normandy");
  const ew = beat(4, "eleven_weeks");
  const wb = beat(4, "won_by");
  return (
    <SceneFrame>
      <Caption text="The Liberation of France" size={140} top={240} />
      <Caption text="*Explained*" at={0.5} size={110} top={410} />
      <Caption text="1944" at={1.0} size={52} top={550} weight={500} />
      <Stage>
        <g opacity={lin(t, no, no + 0.5)}>
          <path d="M300 820 Q480 800 660 820" />
        </g>
        <g opacity={lin(t, ew, ew + 0.5)}>
          <path d="M680 820 L1180 760" stroke={C.red} strokeWidth={10} />
          <Eiffel x={1180} y={640} s={0.45} />
        </g>
        <g opacity={lin(t, wb, wb + 0.5)}>
          {[0, 1, 2, 3].map((i) => (
            <I.Flag key={i} x={1400 + i * 110} y={760} s={0.9} color={i === 3 ? C.red : C.white} />
          ))}
        </g>
      </Stage>
    </SceneFrame>
  );
};

export const F05Bocage: React.FC = () => {
  const t = useT();
  const bo = beat(5, "bocage");
  const fo = beat(5, "fortress");
  return (
    <SceneFrame>
      <Stage>
        <Bocage />
        <rect x={0} y={0} width={1920} height={230} fill="rgba(0,0,0,0.92)" stroke="none" />
        <g opacity={lin(t, fo, fo + 0.5)}>
          {Array.from({ length: 6 }).map((_, i) => (
            <circle key={i} cx={260 + (i % 3) * 600} cy={250 + Math.floor(i / 3) * 460} r={12} fill={C.red} stroke="none" opacity={Math.sin(t * 5 + i) > 0 ? 1 : 0.3} />
          ))}
        </g>
      </Stage>
      <Caption text="*Stuck*" at={0.3} out={bo - 0.3} size={120} top={60} />
      <Caption text="The *bocage*" at={bo + 0.3} size={120} top={60} />
    </SceneFrame>
  );
};

export const F06Civilians: React.FC = () => {
  const t = useT();
  const tt = beat(6, "twenty_thousand");
  return (
    <SceneFrame>
      <Stage>
        <J.City x={260} y={380} s={6} opacity={lin(t, 0.6, 2, 1, 0.25)} />
        {[0, 1, 2].map((i) => (
          <Flash key={i} x={500 + i * 420} y={620} at={0.6 + i * 0.6} t={t} s={1.4} />
        ))}
        <g opacity={lin(t, tt, tt + 0.6)}>
          <J.Candle x={880} y={620} s={1.6} color={C.yellow} />
        </g>
      </Stage>
      <Caption text="Caen · *Saint-Lô*" at={0.3} out={tt - 0.3} size={110} top={60} />
      <Caption text="*~20,000* civilians killed" at={tt + 0.2} size={84} top={60} />
    </SceneFrame>
  );
};

export const F07Culin: React.FC = () => {
  const t = useT();
  const pr = beat(7, "prongs");
  const pu = beat(7, "punch");
  return (
    <SceneFrame>
      <Stage>
        <path d="M1200 980 Q1240 700 1200 440 Q1260 400 1300 440 Q1340 700 1300 980" strokeWidth={14} strokeDasharray="6 12" />
        <g transform={`translate(${ease(t, pu, pu + 2.5, 0, 700)} 0)`}>
          <I.Tank x={300} y={520} s={3.6} />
          <g opacity={lin(t, pr, pr + 0.5)} style={{ filter: RED_GLOW }}>
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M650 ${700 + i * 40} L740 ${690 + i * 40}`} stroke={C.red} strokeWidth={10} />
            ))}
          </g>
        </g>
      </Stage>
      <Caption text="Sergeant Curtis *Culin*" at={0.3} out={pu - 0.3} size={96} top={60} />
      <Caption text="Straight *through*" at={pu + 0.3} size={110} top={60} />
    </SceneFrame>
  );
};

export const F08Cobra: React.FC = () => {
  const t = useT();
  const co = beat(8, "cobra");
  const cr = beat(8, "cracked");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="normandy" strokes={{ France: C.white }}>
          {(proj) => {
            const [sx, sy] = xy(proj, PLACES.stLo);
            return (
              <g>
                <Pin x={sx} y={sy} t={t} r={12} />
                {[0, 1, 2, 3, 4].map((i) => (
                  <Flash key={i} x={sx - 160 + i * 80} y={sy + 40} at={0.8 + i * 0.4} t={t} s={1} />
                ))}
                <DrawPath d={`M${sx} ${sy} L${sx - 40} ${sy + 500}`} p={ease(t, cr, cr + 2)} stroke={C.red} strokeWidth={22} />
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="Operation *Cobra*, 25 July" at={co} out={cr - 0.3} size={84} top={60} />
      <Caption text="The line *cracks*" at={cr + 0.2} size={110} top={60} />
    </SceneFrame>
  );
};

export const F09Falaise: React.FC = () => {
  const t = useT();
  const ra = beat(9, "raced");
  const fa = beat(9, "falaise");
  const pl = beat(9, "planes");
  const ev = beat(9, "eisenhower_visit");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="france" strokes={{ France: C.white }}>
          {(proj) => {
            const [fx, fy] = xy(proj, PLACES.falaise);
            return (
              <g>
                <DrawPath d={arc(proj, PLACES.stLo, [0.5, 47.5], 0.2)} p={ease(t, ra, ra + 2)} stroke={C.red} strokeWidth={16} />
                <DrawPath d={arc(proj, [0.5, 47.5], [2.3, 48.6], -0.2)} p={ease(t, ra + 1.5, ra + 3.5)} stroke={C.red} strokeWidth={16} />
                <g opacity={lin(t, fa, fa + 0.5)}>
                  <ellipse cx={fx} cy={fy} rx={70} ry={45} stroke={C.red} strokeWidth={8} strokeDasharray="14 10" />
                  {[0, 1, 2, 3].map((i) => (
                    <Flash key={i} x={fx - 40 + i * 30} y={fy} at={pl + 0.4 + i * 0.5} t={t} s={0.6} />
                  ))}
                </g>
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="Patton's *Third Army*" at={ra - 0.5} out={fa - 0.3} size={84} top={60} />
      <Caption text="The Falaise *pocket*" at={fa + 0.2} out={ev - 0.3} size={96} top={60} />
      <Appear at={ev + 0.4} style={{ left: 0, right: 0, bottom: 110, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 52, color: C.white }}>"HUNDREDS OF YARDS ... NOTHING BUT THE DEAD"</div>
      </Appear>
    </SceneFrame>
  );
};

export const F10Provence: React.FC = () => {
  const t = useT();
  const fs = beat(10, "french_soldiers");
  const po = beat(10, "ports");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="france" strokes={{ France: C.white }}>
          {(proj) => {
            const [px, py] = xy(proj, PLACES.provence);
            const [mx, my] = xy(proj, PLACES.marseille);
            const [tx, ty] = xy(proj, PLACES.toulon);
            return (
              <g>
                {[0, 1, 2].map((i) => (
                  <J.LandingCraft key={i} x={px - 60 + i * 50} y={py + lin(t, 0.3, 3, 160, 10) + i * 20} s={0.6} />
                ))}
                <g opacity={lin(t, po, po + 0.5)}>
                  <Pin x={mx} y={my} t={t} r={10} />
                  <Pin x={tx} y={ty} t={t} r={10} />
                </g>
                <DrawPath d={arc(proj, PLACES.provence, [5, 45.8], 0.1)} p={ease(t, po + 0.5, po + 3)} stroke={C.red} strokeWidth={14} />
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="Provence, *15 August*" at={0.3} out={fs - 0.3} size={96} top={60} />
      <Caption text="Many were *French*" at={fs + 0.2} out={po - 0.3} size={96} top={60} />
      <Caption text="Marseille · *Toulon*" at={po + 0.3} size={96} top={60} />
    </SceneFrame>
  );
};

export const F11Resistance: React.FC = () => {
  const t = useT();
  const sa = beat(11, "sabotage");
  const op = beat(11, "openly");
  return (
    <SceneFrame>
      <Stage>
        <path d="M0 760 L1920 760 M0 800 L1920 800" />
        {Array.from({ length: 24 }).map((_, i) => (
          <path key={i} d={`M${i * 80 + 20} 750 L${i * 80 + 20} 810`} opacity={0.6} />
        ))}
        <Flash x={960} y={760} at={sa + 0.6} t={t} s={2} />
        <g opacity={lin(t, op, op + 0.6)}>
          {[0, 1, 2, 3, 4].map((i) => (
            <I.PersonRun key={i} x={300 + i * 280} y={420} s={1.6} />
          ))}
        </g>
      </Stage>
      <Caption text="The *Resistance*" at={0.3} out={op - 0.3} size={110} top={60} />
      <Caption text="Out in the *open*" at={op + 0.2} size={110} top={60} />
    </SceneFrame>
  );
};

export const F12Oradour: React.FC = () => {
  const t = useT();
  const k = beat(12, "killed_643");
  const rm = beat(12, "ruins_memorial");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={lin(t, 0.3, 1) * lin(t, rm - 0.3, rm, 1, 0.5)}>
          <path d="M200 900 L200 600 L320 520 L440 600 L440 900 M560 900 L560 640 L640 560 L720 640 L720 900 M900 900 L900 520 L960 470 L1020 520 L1020 900 M1200 900 L1200 600 L1300 520 L1400 600 L1400 900 M1540 900 L1540 640 L1620 570 L1700 640 L1700 900 M120 900 L1800 900" />
        </g>
        <g opacity={lin(t, rm, rm + 0.6)}>
          <J.Candle x={880} y={380} s={1.6} color={C.yellow} />
        </g>
      </Stage>
      <Caption text="Oradour-sur-Glane, *10 June 1944*" at={0.3} out={k - 0.3} size={76} top={60} />
      <Caption text="*643* killed" at={k + 0.2} size={110} top={60} />
    </SceneFrame>
  );
};

export const F13Bypass: React.FC = () => {
  const t = useT();
  const sf = beat(13, "street_fighting");
  const fe = beat(13, "feeding");
  const ar = beat(13, "around");
  return (
    <SceneFrame>
      <Stage>
        <Eiffel x={860} y={300} s={1.2} />
        <g opacity={lin(t, sf, sf + 0.5)}>
          <Flash x={700} y={640} at={sf + 0.4} t={t} s={1} />
          <Flash x={1240} y={560} at={sf + 0.9} t={t} s={1} />
        </g>
        <g opacity={lin(t, fe, fe + 0.5)}>
          <I.Bread x={300} y={600} s={2} />
        </g>
        <DrawPath d="M200 980 Q960 120 1720 980" p={ease(t, ar, ar + 2)} stroke={C.red} strokeWidth={12} />
      </Stage>
      <Caption text="Eisenhower: *skip Paris*" at={0.3} size={96} top={60} />
    </SceneFrame>
  );
};

export const F14Uprising: React.FC = () => {
  const t = useT();
  const ba = beat(14, "barricades");
  const dg = beat(14, "de_gaulle");
  const lc = beat(14, "leclerc");
  return (
    <SceneFrame>
      <Stage>
        <Eiffel x={1500} y={260} s={1} />
        <g opacity={lin(t, ba, ba + 0.5)}>
          <path d="M200 900 L360 760 L520 900 M380 900 L560 780 L700 900 M100 900 L800 900" strokeWidth={8} />
        </g>
        {Array.from({ length: 6 }).map((_, i) => (
          <I.Person key={i} x={180 + i * 110} y={560} s={1.2} opacity={lin(t, 0.3 + i * 0.2, 0.6 + i * 0.2)} />
        ))}
        <g opacity={lin(t, lc, lc + 0.5)}>
          {[0, 1, 2].map((i) => (
            <I.Tank key={i} x={lin(t, lc, lc + 6, 1920, 900) + i * 220} y={760} s={1.4} />
          ))}
        </g>
      </Stage>
      <Caption text="*19 August*: Paris rises" at={0.3} out={dg - 0.3} size={96} top={60} />
      <Caption text="Charles de *Gaulle*" at={dg + 0.2} out={lc - 0.3} size={96} top={60} />
      <Caption text="General *Leclerc*" at={lc + 0.2} size={96} top={60} />
    </SceneFrame>
  );
};

export const F15Bells: React.FC = () => {
  const t = useT();
  const sp = beat(15, "spanish");
  const be = beat(15, "bells");
  return (
    <SceneFrame>
      <Stage>
        <I.Palace x={560} y={220} s={8} />
        <g opacity={lin(t, sp, sp + 0.5) * lin(t, be - 0.3, be, 1, 0.4)}>
          {["GUADALAJARA", "MADRID"].map((n, i) => (
            <text key={n} x={500 + i * 700} y={960} fontFamily={FONT} fontWeight={700} fontSize={56} fill={C.red} stroke="none">{n}</text>
          ))}
        </g>
        <g opacity={lin(t, be, be + 0.5)}>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`rotate(${Math.sin(t * 4 + i) * 18} ${300 + i * 440} 180)`}>
              <path d={`M${260 + i * 440} 260 Q${260 + i * 440} 180 ${300 + i * 440} 180 Q${340 + i * 440} 180 ${340 + i * 440} 260 Z M${300 + i * 440} 180 L${300 + i * 440} 150`} />
            </g>
          ))}
        </g>
      </Stage>
      <Caption text="*24 August*: the city hall" at={0.3} out={sp - 0.3} size={84} top={60} />
      <Caption text="Spanish *Republicans*" at={sp + 0.2} out={be - 0.3} size={96} top={60} />
      <Caption text="The bells *ring*" at={be + 0.3} size={110} top={60} />
    </SceneFrame>
  );
};

export const F16Ruins: React.FC = () => {
  const t = useT();
  const fr = beat(16, "field_ruins");
  const ex = beat(16, "explosives");
  const ch = beat(16, "choltitz");
  const su = beat(16, "surrendered");
  return (
    <SceneFrame>
      <Stage>
        <Eiffel x={860} y={300} s={1.2} />
        <path d="M200 900 Q560 820 960 900 T1720 900" />
        <g opacity={lin(t, ex, ex + 0.5) * lin(t, su, su + 0.6, 1, 0)}>
          {[400, 760, 1160, 1520].map((x, i) => (
            <rect key={i} x={x} y={860} width={50} height={40} fill={C.red} stroke={C.red} />
          ))}
        </g>
        <g opacity={lin(t, su, su + 0.5)}>
          <I.Flag x={1300} y={420} s={2} />
        </g>
      </Stage>
      <Caption text={'"A field of *ruins*"'} at={fr - 0.4} out={ch - 0.3} size={110} top={60} />
      <Caption text="Dietrich von *Choltitz*" at={ch + 0.2} out={su - 0.3} size={96} top={60} />
      <Caption text="*25 August*: surrender" at={su + 0.2} size={96} top={60} />
    </SceneFrame>
  );
};

export const F17DeGaulle: React.FC = () => {
  const t = useT();
  const li = beat(17, "liberated");
  const ch = beat(17, "champs");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={lin(t, ch - 0.3, ch, 1, 0)}>
          <J.Podium x={760} y={300} s={4.4} />
        </g>
        <g opacity={lin(t, ch, ch + 0.5)}>
          <path d="M960 160 L960 300 M880 300 L1040 300 L1040 420 L880 420 Z M900 420 L900 360 Q960 320 1020 360 L1020 420" />
          {Array.from({ length: 30 }).map((_, i) => (
            <I.Person key={i} x={100 + (i % 15) * 120} y={560 + Math.floor(i / 15) * 170} s={0.9} color={i === 7 ? C.red : C.white} />
          ))}
        </g>
      </Stage>
      <Appear at={0.4} out={li + 1.5} style={{ left: 0, right: 0, top: 140, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 64, color: C.white, lineHeight: 1.15 }}>
          PARIS OUTRAGED · PARIS BROKEN · PARIS MARTYRED
          <br />
          <span style={{ color: C.red, fontSize: 96 }}>BUT PARIS LIBERATED</span>
        </div>
      </Appear>
      <Caption text="The Champs-*Élysées*" at={ch + 0.3} size={96} top={60} />
    </SceneFrame>
  );
};

export const F18Darker: React.FC = () => {
  const t = useT();
  const sh = beat(18, "shaved");
  return (
    <SceneFrame>
      <Stage>
        {Array.from({ length: 10 }).map((_, i) => (
          <I.Person key={i} x={180 + i * 165} y={540} s={1.3} opacity={0.5} />
        ))}
        <g opacity={lin(t, sh, sh + 0.6)}>
          <I.Head x={860} y={260} s={2} color={C.red} />
        </g>
      </Stage>
      <Caption text="A darker *side*" at={0.3} size={110} top={60} />
    </SceneFrame>
  );
};

export const F19Pockets: React.FC = () => {
  const t = useT();
  const fr = beat(19, "free");
  const ph = beat(19, "ports_held");
  const sn = beat(19, "saint_nazaire");
  const ae = beat(19, "after_end");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="france" strokes={{ France: C.white }} fills={{ France: `rgba(242,242,242,${0.25 * lin(t, fr, fr + 1)})` }}>
          {(proj) => (
            <g opacity={lin(t, ph, ph + 0.5)}>
              {[PLACES.stNazaire, PLACES.lorient, [-1.15, 46.15] as const, [-1.2, 45.7] as const].map((p, i) => {
                const [x, y] = xy(proj, p);
                return <circle key={i} cx={x} cy={y} r={i === 0 && t > sn ? 26 : 16} fill={C.red} stroke="none" style={{ filter: RED_GLOW }} />;
              })}
            </g>
          )}
        </WorldMap>
      </Stage>
      <Caption text="Autumn *1944*" at={0.3} out={sn - 0.3} size={96} top={60} />
      <Caption text="Saint-*Nazaire*" at={sn + 0.2} out={ae - 0.3} size={110} top={60} />
      <Caption text="*11 May 1945*" at={ae - 0.6} size={110} top={60} />
      <Appear at={ae + 0.4} style={{ left: 0, right: 0, top: 200, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 52, color: C.white }}>3 DAYS AFTER VICTORY IN EUROPE</div>
      </Appear>
    </SceneFrame>
  );
};

export const F20Bulge: React.FC = () => {
  const t = useT();
  const sb = beat(20, "struck_back");
  const end = endCardAt(timings);
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, end - 0.6, end, 1, 0) }}>
        <I.Calendar x={260} y={300} s={3.4} />
        <text x={430} y={620} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={90} fill={C.white} stroke="none">DEC</text>
        <g opacity={lin(t, sb, sb + 0.5)}>
          {[0, 1, 2, 3, 4].map((i) => (
            <I.Tree key={i} x={900 + i * 160} y={360 + (i % 2) * 60} s={2.4} />
          ))}
          <path d="M1700 900 Q1300 760 1000 860" stroke={C.red} strokeWidth={16} />
        </g>
      </Stage>
      <Caption text={'"Over by *Christmas*"'} at={0.4} out={sb - 0.3} size={96} top={60} />
      <Caption text="The *Ardennes*" at={sb + 0.3} out={end - 0.6} size={110} top={60} />
      <EndCard at={end} title="The Battle of the Bulge" />
    </SceneFrame>
  );
};

export const FRANCE_SCENES = [
  { name: "Hook: hedges", Component: F01Hedges },
  { name: "Hook: the order", Component: F02Order },
  { name: "Hook: the garrison", Component: F03Garrison },
  { name: "Title", Component: F04Title },
  { name: "The bocage", Component: F05Bocage },
  { name: "Civilians", Component: F06Civilians },
  { name: "Culin's prongs", Component: F07Culin },
  { name: "Operation Cobra", Component: F08Cobra },
  { name: "Patton and Falaise", Component: F09Falaise },
  { name: "Provence", Component: F10Provence },
  { name: "The Resistance", Component: F11Resistance },
  { name: "Oradour", Component: F12Oradour },
  { name: "Skip Paris?", Component: F13Bypass },
  { name: "Paris rises", Component: F14Uprising },
  { name: "The bells", Component: F15Bells },
  { name: "Field of ruins", Component: F16Ruins },
  { name: "De Gaulle", Component: F17DeGaulle },
  { name: "A darker side", Component: F18Darker },
  { name: "The Atlantic pockets", Component: F19Pockets },
  { name: "The Bulge + end screen", Component: F20Bulge },
];
